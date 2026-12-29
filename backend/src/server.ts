import { PrismaClient } from '@prisma/client';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createPrismaStore } from './services/prisma-store.js';

const env = loadEnv(process.env);
const db = new PrismaClient();
const app = createApp({ store: createPrismaStore(db), webOrigin: env.WEB_ORIGIN, trustProxy: env.TRUST_PROXY });
const server = app.listen(env.PORT, () => console.log(`API listening on port ${env.PORT}`));

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => server.close(() => void db.$disconnect().finally(() => process.exit(0))));
}
