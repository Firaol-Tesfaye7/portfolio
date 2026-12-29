import type { RequestHandler, Request } from 'express';
import type { AuthService } from '../services/auth.js';

/** Attaches the authenticated userId to `req` for downstream handlers. */
declare module 'express-serve-static-core' {
  interface Request {
    adminId?: string;
  }
}

/** Rejects unauthenticated requests with 401. */
export function requireAuth(auth: AuthService): RequestHandler {
  return async (req, res, next) => {
    const userId = await auth.verify(req);
    if (!userId) {
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });
      return;
    }
    req.adminId = userId;
    next();
  };
}
