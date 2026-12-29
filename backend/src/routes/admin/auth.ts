import { Router } from 'express';
import { z } from 'zod';
import { rateLimit } from '../../middleware/rate-limit.js';
import type { AuthService } from '../../services/auth.js';

const loginSchema = z.object({
  email:    z.string().trim().email(),
  password: z.string().min(1).max(200),
});

export function adminAuthRoutes(auth: AuthService): Router {
  const router = Router();

  /** POST /api/admin/auth/login */
  router.post('/login', rateLimit(10, 15 * 60_000), async (req, res) => {
    const body = loginSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Email and password are required' } });
      return;
    }
    const ok = await auth.login(req, res, body.data.email, body.data.password);
    if (!ok) {
      // Same message for wrong email and wrong password — no user enumeration
      res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } });
      return;
    }
    res.json({ ok: true });
  });

  /** POST /api/admin/auth/logout */
  router.post('/logout', async (req, res) => {
    await auth.logout(req, res);
    res.json({ ok: true });
  });

  /** GET /api/admin/auth/me — verify session, return minimal user info */
  router.get('/me', async (req, res) => {
    const userId = await auth.verify(req);
    if (!userId) {
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
      return;
    }
    res.json({ userId });
  });

  return router;
}
