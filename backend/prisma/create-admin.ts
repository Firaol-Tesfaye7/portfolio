/**
 * One-time admin bootstrap.
 * Run once after first deployment to create the administrator account.
 * Usage:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=strongpassword \
 *   node ../node_modules/tsx/dist/cli.mjs --env-file=.env prisma/create-admin.ts
 *
 * The script is idempotent: re-running it updates the password if the email exists.
 * Delete or rotate credentials after the first login.
 */
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/crypto.js';

const db = new PrismaClient();

async function main() {
  const email    = process.env['ADMIN_EMAIL'];
  const password = process.env['ADMIN_PASSWORD'];

  if (!email || !password) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables.');
    process.exit(1);
  }
  if (password.length < 12) {
    console.error('ADMIN_PASSWORD must be at least 12 characters.');
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);

  await db.adminUser.upsert({
    where:  { email },
    update: { passwordHash },
    create: { email, passwordHash },
  });

  console.log(`✔ Admin account ready: ${email}`);
  console.log('  Delete the ADMIN_EMAIL / ADMIN_PASSWORD variables from your environment after first login.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
