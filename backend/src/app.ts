import express, { Router } from 'express';
import cookieParser from 'cookie-parser';
import type { HealthResponse } from '@portfolio/shared';
import { errorHandler, notFound } from './middleware/errors.js';
import { securityHeaders } from './middleware/security.js';
import { publicRoutes } from './routes/public.js';
import { adminAuthRoutes } from './routes/admin/auth.js';
import { adminProjectRoutes } from './routes/admin/projects.js';
import { adminMessageRoutes } from './routes/admin/messages.js';
import { adminSkillRoutes } from './routes/admin/skills.js';
import { adminJourneyRoutes } from './routes/admin/journey.js';
import { adminProfileRoutes } from './routes/admin/profile.js';
import { adminOverviewRoutes } from './routes/admin/overview.js';
import type { PublicStore } from './services/store.js';
import type { AuthService } from './services/auth.js';
import type { AuditService } from './services/audit.js';
import type { PrismaClient } from '@prisma/client';

export interface AppOptions {
  store: PublicStore;
  db: PrismaClient;
  auth: AuthService;
  audit: AuditService;
  webOrigin: string;
  trustProxy?: number;
}

export function createApp({ store, db, auth, audit, webOrigin, trustProxy = 0 }: AppOptions) {
  const app = express();
  app.set('trust proxy', trustProxy);
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(cookieParser());
  app.use(express.json({ limit: '32kb' }));

  const api = Router();

  /* ── health ─────────────────────────────────────────────────────────── */
  api.get('/health', (_req, res) => {
    const payload: HealthResponse = { status: 'ok' };
    res.json(payload);
  });

  /* ── public routes ──────────────────────────────────────────────────── */
  api.use(publicRoutes(store, webOrigin));

  /* ── admin routes ───────────────────────────────────────────────────── */
  api.use('/admin/auth',     adminAuthRoutes(auth));
  api.use('/admin/overview', adminOverviewRoutes(db, auth));
  api.use('/admin/projects', adminProjectRoutes(db, auth, audit));
  api.use('/admin/messages', adminMessageRoutes(db, auth, audit));
  api.use('/admin/skills',   adminSkillRoutes(db, auth, audit));
  api.use('/admin/journey',  adminJourneyRoutes(db, auth, audit));
  api.use('/admin/profile',  adminProfileRoutes(db, auth, audit));

  app.use('/api', api);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
