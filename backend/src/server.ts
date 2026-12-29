import { PrismaClient } from '@prisma/client';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createPrismaStore } from './services/prisma-store.js';
import { createAuthService } from './services/auth.js';
import { createAuditService } from './services/audit.js';

const env  = loadEnv(process.env);
const db   = new PrismaClient();
const store = createPrismaStore(db);
const auth  = createAuthService(db, env.NODE_ENV === 'production');
const audit = createAuditService(db);

const app = createApp({
  store, db, auth, audit,
  webOrigin:   env.WEB_ORIGIN,
  trustProxy:  env.TRUST_PROXY,
});

const server = app.listen(env.PORT, () =>
  console.log(`API listening on port ${env.PORT}`),
);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () =>
    server.close(() => void db.$disconnect().finally(() => process.exit(0))),
  );
}
