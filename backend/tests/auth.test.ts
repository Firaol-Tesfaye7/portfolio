/**
 * Authentication and authorization tests.
 * Uses in-memory stubs only — no database required.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApp } from '../src/app.js';
import { emptyStore, stubDb, rejectAuth, acceptAuth, noopAudit } from './helpers.js';

const ORIGIN = 'http://localhost:5173';

async function start(authOverride = rejectAuth) {
  const server = createApp({
    store: emptyStore, db: stubDb,
    auth: authOverride, audit: noopAudit,
    webOrigin: ORIGIN,
  }).listen(0);
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  return { base, close: () => server.close() };
}

test('unauthenticated request to admin overview returns 401', async () => {
  const app = await start(rejectAuth);
  const res = await fetch(`${app.base}/admin/overview`);
  assert.equal(res.status, 401);
  const body = await res.json() as { error: { code: string } };
  assert.equal(body.error.code, 'UNAUTHORIZED');
  app.close();
});

test('unauthenticated request to admin projects returns 401', async () => {
  const app = await start(rejectAuth);
  const res = await fetch(`${app.base}/admin/projects`);
  assert.equal(res.status, 401);
  app.close();
});

test('unauthenticated request to admin messages returns 401', async () => {
  const app = await start(rejectAuth);
  const res = await fetch(`${app.base}/admin/messages`);
  assert.equal(res.status, 401);
  app.close();
});

test('unauthenticated request to admin skills returns 401', async () => {
  const app = await start(rejectAuth);
  const res = await fetch(`${app.base}/admin/skills`);
  assert.equal(res.status, 401);
  app.close();
});

test('unauthenticated request to admin journey returns 401', async () => {
  const app = await start(rejectAuth);
  const res = await fetch(`${app.base}/admin/journey`);
  assert.equal(res.status, 401);
  app.close();
});

test('unauthenticated request to admin profile returns 401', async () => {
  const app = await start(rejectAuth);
  const res = await fetch(`${app.base}/admin/profile`);
  assert.equal(res.status, 401);
  app.close();
});

test('login route exists and rejects bad credentials', async () => {
  const app = await start(rejectAuth);
  const res = await fetch(`${app.base}/admin/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'admin@example.com', password: 'wrong' }),
  });
  assert.equal(res.status, 401);
  app.close();
});

test('login with missing fields returns 400', async () => {
  const app = await start(rejectAuth);
  const res = await fetch(`${app.base}/admin/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email' }),
  });
  assert.equal(res.status, 400);
  app.close();
});

test('/me returns 401 when not authenticated', async () => {
  const app = await start(rejectAuth);
  const res = await fetch(`${app.base}/admin/auth/me`);
  assert.equal(res.status, 401);
  app.close();
});

test('health is accessible without authentication', async () => {
  const app = await start(rejectAuth);
  const res = await fetch(`${app.base}/health`);
  assert.equal(res.status, 200);
  app.close();
});

test('public projects endpoint is accessible without authentication', async () => {
  const app = await start(rejectAuth);
  const res = await fetch(`${app.base}/projects`);
  assert.equal(res.status, 200);
  app.close();
});
