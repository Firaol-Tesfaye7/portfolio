/**
 * Cryptographic helpers using node:crypto only — no third-party deps.
 */
import { createHash, randomBytes, scrypt as _scrypt, timingSafeEqual } from 'node:crypto';

const SCRYPT_N      = 16_384;
const SCRYPT_r      = 8;
const SCRYPT_p      = 1;
const SCRYPT_KEYLEN = 64;
const SCRYPT_OPTS   = { N: SCRYPT_N, r: SCRYPT_r, p: SCRYPT_p };

function scryptAsync(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    _scrypt(password, salt, SCRYPT_KEYLEN, SCRYPT_OPTS, (err, derived) => {
      if (err) reject(err); else resolve(derived);
    }),
  );
}

/** Returns `salt:hash` to store in the database. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const hash = await scryptAsync(password, salt);
  return `${salt}:${hash.toString('hex')}`;
}

/** Returns true iff password matches the stored `salt:hash`. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hashHex] = stored.split(':');
  if (!salt || !hashHex) return false;
  const known = Buffer.from(hashHex, 'hex');
  let derived: Buffer;
  try {
    derived = await scryptAsync(password, salt);
  } catch {
    return false;
  }
  if (derived.length !== known.length) return false;
  return timingSafeEqual(derived, known);
}

/** 32-byte random hex token (used as the raw session token sent in the cookie). */
export function generateToken(): string {
  return randomBytes(32).toString('hex');
}

/** SHA-256 hex of a token (what gets stored in the database). */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** 24-byte random hex CSRF token. */
export function generateCsrf(): string {
  return randomBytes(24).toString('hex');
}
