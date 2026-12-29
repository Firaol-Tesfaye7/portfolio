/**
 * Authentication service.
 *
 * Session lifecycle:
 *   login  → create Session row (tokenHash + csrfToken), set two cookies
 *   verify → look up Session by tokenHash, check expiry
 *   logout → delete Session row, clear cookies
 *
 * Cookies:
 *   session  — raw token, HttpOnly, SameSite=Lax, Secure in production
 *   csrf     — CSRF token, readable by JS, SameSite=Strict, Secure in production
 *
 * Login protection:
 *   Fixed-window in-memory rate limiter: max 10 attempts per IP per 15 min.
 *   After 10 failures the IP is locked out for the rest of the window.
 *   Timing-safe password comparison always runs regardless of whether the
 *   user exists, to avoid user-enumeration via timing.
 */
import type { Request, Response, CookieOptions } from 'express';
import type { PrismaClient } from '@prisma/client';
import {
  verifyPassword, generateToken, hashToken, generateCsrf,
} from '../utils/crypto.js';

const SESSION_TTL_MS  = 8 * 60 * 60 * 1000; // 8 hours
const COOKIE_SESSION  = 'session';
const COOKIE_CSRF     = 'csrf';

export const SESSION_HEADER = 'x-csrf-token';

/* ── login rate limit ──────────────────────────────────────────────────── */
interface Window { count: number; resetAt: number; }
const loginAttempts = new Map<string, Window>();
const LOGIN_MAX     = 10;
const LOGIN_WIN_MS  = 15 * 60_000;

function checkLoginLimit(ip: string): boolean {
  const now  = Date.now();
  let win    = loginAttempts.get(ip);
  if (!win || win.resetAt <= now) {
    win = { count: 0, resetAt: now + LOGIN_WIN_MS };
    loginAttempts.set(ip, win);
  }
  win.count += 1;
  return win.count <= LOGIN_MAX;
}

/* ── cookie helpers ────────────────────────────────────────────────────── */
function cookieOpts(prod: boolean): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: prod,
    path: '/',
  };
}

function setCookies(res: Response, token: string, csrf: string, prod: boolean) {
  const base = cookieOpts(prod);
  res.cookie(COOKIE_SESSION, token, { ...base, maxAge: SESSION_TTL_MS });
  res.cookie(COOKIE_CSRF, csrf, {
    ...base,
    httpOnly: false,
    sameSite: 'strict',
    maxAge: SESSION_TTL_MS,
  });
}

function clearCookies(res: Response) {
  res.clearCookie(COOKIE_SESSION, { path: '/' });
  res.clearCookie(COOKIE_CSRF,    { path: '/' });
}

/* ── AuthService ───────────────────────────────────────────────────────── */
export interface AuthService {
  login(req: Request, res: Response, email: string, password: string): Promise<boolean>;
  verify(req: Request): Promise<string | null>;   // returns userId or null
  logout(req: Request, res: Response): Promise<void>;
}

export function createAuthService(db: PrismaClient, prod: boolean): AuthService {
  return {
    async login(req, res, email, password) {
      const ip = req.ip ?? 'unknown';
      if (!checkLoginLimit(ip)) return false;

      const user = await db.adminUser.findUnique({ where: { email } });

      // Always run verify to prevent timing-based user enumeration
      const DUMMY = 'a:' + '0'.repeat(128);
      const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY);

      if (!ok || !user) return false;

      const token = generateToken();
      const csrf  = generateCsrf();

      await db.session.create({
        data: {
          tokenHash: hashToken(token),
          csrfToken: csrf,
          userId:    user.id,
          expiresAt: new Date(Date.now() + SESSION_TTL_MS),
        },
      });

      // Sweep expired sessions for this user (best-effort, non-blocking)
      void db.session.deleteMany({
        where: { userId: user.id, expiresAt: { lt: new Date() } },
      });

      setCookies(res, token, csrf, prod);
      return true;
    },

    async verify(req) {
      const token = req.cookies?.[COOKIE_SESSION] as string | undefined;
      if (!token) return null;

      const session = await db.session.findUnique({
        where: { tokenHash: hashToken(token) },
      });
      if (!session) return null;
      if (session.expiresAt <= new Date()) {
        await db.session.delete({ where: { id: session.id } }).catch(() => {});
        return null;
      }

      // CSRF double-submit check for state-mutating methods
      const method = req.method.toUpperCase();
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
        const headerCsrf = req.get(SESSION_HEADER);
        if (!headerCsrf || headerCsrf !== session.csrfToken) return null;
      }

      return session.userId;
    },

    async logout(req, res) {
      const token = req.cookies?.[COOKIE_SESSION] as string | undefined;
      if (token) {
        await db.session.deleteMany({
          where: { tokenHash: hashToken(token) },
        }).catch(() => {});
      }
      clearCookies(res);
    },
  };
}
