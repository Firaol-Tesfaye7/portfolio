import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { contactSchema } from '@portfolio/shared';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { emptyStore, stubDb, rejectAuth, noopAudit } from './helpers.js';

let server: Server;
let base: string;

before(async () => {
  server = createApp({
    store: emptyStore, db: stubDb, auth: rejectAuth, audit: noopAudit,
    webOrigin: 'http://localhost:5173',
  }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());

test('health responds with security headers', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.ok(res.headers.get('content-security-policy')?.includes("frame-ancestors 'none'"));
  assert.ok(res.headers.get('permissions-policy')?.includes('geolocation=()'));
  assert.equal(res.headers.get('x-powered-by'), null);
});

test('unknown routes return a JSON 404', async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 404);
  assert.equal(((await res.json()) as { error: { code: string } }).error.code, 'NOT_FOUND');
});

test('malformed and oversized bodies are refused without stack traces', async () => {
  for (const [payload, status] of [['{bad', 400], [JSON.stringify({ a: 'x'.repeat(40_000) }), 413]] as const) {
    const res = await fetch(`${base}/api/health`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: payload,
    });
    assert.equal(res.status, status);
    assert.doesNotMatch(await res.text(), /at |node_modules/);
  }
});

test('environment validation names bad variables but not values', () => {
  assert.throws(
    () => loadEnv({ DATABASE_URL: 'secret-value', WEB_ORIGIN: 'http://localhost:5173', SESSION_SECRET: 'x'.repeat(32) }),
    (e: Error) => e.message.includes('DATABASE_URL') && !e.message.includes('secret-value'),
  );
});

test('SESSION_SECRET must be at least 32 characters', () => {
  assert.throws(
    () => loadEnv({ DATABASE_URL: 'postgresql://a:b@c/d', WEB_ORIGIN: 'http://localhost:5173', SESSION_SECRET: 'tooshort' }),
    (e: Error) => e.message.includes('SESSION_SECRET'),
  );
});

test('contact schema trims input and rejects extra fields', () => {
  const ok = { name: ' Abel ', email: 'a@example.com', subject: 'Hello', message: 'A long enough message.' };
  assert.equal(contactSchema.parse(ok).name, 'Abel');
  assert.equal(contactSchema.safeParse({ ...ok, role: 'ADMIN' }).success, false);
  assert.equal(contactSchema.safeParse({ ...ok, email: 'nope' }).success, false);
});
