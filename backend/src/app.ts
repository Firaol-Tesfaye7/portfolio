import express, { Router } from 'express';
import type { HealthResponse } from '@portfolio/shared';
import { errorHandler, notFound } from './middleware/errors.js';
import { securityHeaders } from './middleware/security.js';
import { publicRoutes } from './routes/public.js';
import type { PublicStore } from './services/store.js';

export interface AppOptions {
  store: PublicStore;
  webOrigin: string;
  /** Number of reverse proxies in front of the API, so req.ip is the visitor. */
  trustProxy?: number;
}

export function createApp({ store, webOrigin, trustProxy = 0 }: AppOptions) {
  const app = express();
  app.set('trust proxy', trustProxy);
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(express.json({ limit: '32kb' }));

  const api = Router();
  // Liveness only; it does not check the database.
  api.get('/health', (_req, res) => {
    const payload: HealthResponse = { status: 'ok' };
    res.json(payload);
  });

  api.use(publicRoutes(store, webOrigin));

  app.use('/api', api);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
