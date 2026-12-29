/**
 * Shared test helpers.
 * Provides minimal in-memory stubs for db, auth, and audit
 * so tests do not need a real database or running server.
 */
import type { PrismaClient } from '@prisma/client';
import type { PublicStore } from '../src/services/store.js';
import type { AuthService } from '../src/services/auth.js';
import type { AuditService } from '../src/services/audit.js';
import type { ContactInput, ProjectQuery } from '@portfolio/shared';

export const emptyStore: PublicStore = {
  listProjects: async ()  => ({ items: [], total: 0 }),
  findProject:  async ()  => null,
  listCategories: async () => [],
  listTechnologies: async () => [],
  listSkills:   async ()  => [],
  listJourney:  async ()  => [],
  getProfile:   async ()  => null,
  saveMessage:  async ()  => {},
};

/** Minimal PrismaClient stub — only the methods used by admin routes in tests. */
export const stubDb = {} as unknown as PrismaClient;

/** Auth stub that always rejects — overridden per-test when needed. */
export const rejectAuth: AuthService = {
  login:  async () => false,
  verify: async () => null,
  logout: async () => {},
};

/** Auth stub that always approves as a fixed userId. */
export function acceptAuth(userId = 'test-admin'): AuthService {
  return {
    login:  async () => true,
    verify: async () => userId,
    logout: async () => {},
  };
}

export const noopAudit: AuditService = {
  log: async () => {},
};

/** Build a store with per-test overrides. */
export function makeStore(overrides: Partial<PublicStore> & { saved?: ContactInput[]; queries?: ProjectQuery[] } = {}): PublicStore {
  const saved  = overrides.saved  ?? [];
  const queries = overrides.queries ?? [];
  return {
    ...emptyStore,
    listProjects: async (q) => { queries.push(q); return { items: [], total: 0 }; },
    saveMessage:  async (m) => { saved.push(m); },
    ...overrides,
  };
}
