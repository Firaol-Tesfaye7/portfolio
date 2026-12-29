import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { ContactInput, ProjectQuery } from '@portfolio/shared';
import { createApp } from '../src/app.js';
import type { PublicStore } from '../src/services/store.js';
import { stubDb, rejectAuth, noopAudit } from './helpers.js';

const ORIGIN = 'http://localhost:5173';
const message = { name: 'Abel', email: 'a@example.com', subject: 'Hello', message: 'A long enough message.' };

async function start(overrides: Partial<PublicStore> = {}) {
  const saved: ContactInput[]  = [];
  const queries: ProjectQuery[] = [];

  const store: PublicStore = {
    listProjects:    async (q) => (queries.push(q), { items: [], total: 0 }),
    findProject:     async ()  => null,
    listCategories:  async ()  => [],
    listTechnologies: async () => [],
    listSkills:      async ()  => [],
    listJourney:     async ()  => [],
    getProfile:      async ()  => null,
    saveMessage:     async (m) => void saved.push(m),
    ...overrides,
  };

  const server = createApp({
    store, db: stubDb, auth: rejectAuth, audit: noopAudit,
    webOrigin: ORIGIN,
  }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;

  const send = (body: unknown, origin = ORIGIN) =>
    fetch(`${base}/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin },
      body: JSON.stringify(body),
    });

  return { base, send, saved, queries, close: () => server.close() };
}

test('project list applies defaults and passes filters on', async () => {
  const app = await start();
  const res = await fetch(`${app.base}/projects?technology=python&page=2`);
  assert.equal(res.status, 200);
  assert.deepEqual(app.queries[0], { technology: 'python', sort: 'featured', page: 2, pageSize: 12 });
  app.close();
});

test('invalid filters are rejected', async () => {
  const app = await start();
  for (const qs of ['status=DONE', 'pageSize=500', 'publishState=DRAFT', 'sort=a&sort=b']) {
    assert.equal((await fetch(`${app.base}/projects?${qs}`)).status, 400, qs);
  }
  assert.equal(app.queries.length, 0);
  app.close();
});

test('an unknown project is a 404', async () => {
  const app = await start();
  assert.equal((await fetch(`${app.base}/projects/missing`)).status, 404);
  app.close();
});

test('a valid message is stored once', async () => {
  const app = await start();
  assert.equal((await app.send(message)).status, 201);
  assert.deepEqual(app.saved, [message]);
  app.close();
});

test('bad input and foreign origins store nothing', async () => {
  const app = await start();
  assert.equal((await app.send({ ...message, email: 'x' })).status, 400);
  assert.equal((await app.send(message, 'https://evil.example')).status, 403);
  assert.equal(app.saved.length, 0);
  app.close();
});

test('a storage failure is never reported as success', async (t) => {
  t.mock.method(console, 'error', () => {});
  const app = await start({ saveMessage: async () => Promise.reject(new Error('db down')) });
  const res = await app.send(message);
  assert.equal(res.status, 500);
  assert.doesNotMatch(await res.text(), /db down/);
  app.close();
});

test('the sixth message in a window is rate limited', async () => {
  const app = await start();
  for (let i = 0; i < 5; i++) assert.equal((await app.send(message)).status, 201);
  const res = await app.send(message);
  assert.equal(res.status, 429);
  assert.ok(res.headers.get('retry-after'));
  assert.equal(app.saved.length, 5);
  app.close();
});
