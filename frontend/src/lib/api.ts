import type {
import type {
  ProjectSummary, ProjectDetail, ProjectQuery,
  SkillCategory, JourneyMilestone, Profile, ContactInput,
} from '@portfolio/shared';

const BASE = import.meta.env.VITE_API_URL ?? '/api';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { error?: { message?: string } };
    throw new Error(err?.error?.message ?? `API ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/* ── Projects ──────────────────────────────────────────────────────────── */
export interface ProjectListResponse {
  items: ProjectSummary[];
  total: number;
  page: number;
  pageSize: number;
}

export function fetchProjects(q: Partial<ProjectQuery> = {}): Promise<ProjectListResponse> {
  const params = new URLSearchParams();
  if (q.search)   params.set('search',   q.search);
  if (q.category) params.set('category', q.category);
  if (q.technology) params.set('technology', q.technology);
  if (q.status)   params.set('status',   q.status);
  if (q.sort)     params.set('sort',     q.sort);
  if (q.page)     params.set('page',     String(q.page));
  if (q.pageSize) params.set('pageSize', String(q.pageSize));
  const qs = params.toString();
  return get<ProjectListResponse>(`/projects${qs ? '?' + qs : ''}`);
}

export function fetchProject(slug: string): Promise<ProjectDetail> {
  return get<ProjectDetail>(`/projects/${encodeURIComponent(slug)}`);
}

/* ── Categories & Technologies ─────────────────────────────────────────── */
export function fetchCategories(): Promise<{ slug: string; name: string }[]> {
  return get('/categories');
}

export function fetchTechnologies(): Promise<{ slug: string; name: string }[]> {
  return get('/technologies');
}

/* ── Skills ─────────────────────────────────────────────────────────────── */
export function fetchSkills(): Promise<SkillCategory[]> {
  return get('/skills');
}

/* ── Journey ─────────────────────────────────────────────────────────────── */
export function fetchJourney(): Promise<JourneyMilestone[]> {
  return get('/journey');
}

/* ── Profile ────────────────────────────────────────────────────────────── */
export function fetchProfile(): Promise<Profile> {
  return get('/profile');
}

/* ── Contact ────────────────────────────────────────────────────────────── */
export function submitContact(input: ContactInput): Promise<{ received: boolean }> {
  return post('/contact', input);
}

/* ── Admin ──────────────────────────────────────────────────────────────── */
async function adminGet<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { credentials: 'include' });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

async function adminMutate<T>(
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
): Promise<T> {
  const csrf = document.cookie
    .split('; ')
    .find((r) => r.startsWith('csrf='))
    ?.split('=')[1] ?? '';
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: 'include',
    headers: {
      'content-type': 'application/json',
      'x-csrf-token': csrf,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { error?: { message?: string } };
    throw new Error(err?.error?.message ?? `API ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// Auth
export function adminLogin(email: string, password: string) {
  return post<{ ok: boolean }>('/admin/auth/login', { email, password });
}
export function adminLogout() {
  return adminMutate<{ ok: boolean }>('POST', '/admin/auth/logout');
}
export function adminMe(): Promise<{ userId: string }> {
  return adminGet('/admin/auth/me');
}

// Overview
export interface AdminOverview {
  projects: { total: number; published: number; drafts: number };
  messages: { total: number; unread: number };
  recentActivity: { id: string; action: string; entity: string; entityId: string | null; createdAt: string }[];
}
export function fetchAdminOverview(): Promise<AdminOverview> {
  return adminGet('/admin/overview');
}

// Admin projects
export interface AdminProjectRow {
  id: string; slug: string; title: string; summary: string;
  status: string; publishState: string; featured: boolean;
  repositoryUrl: string | null; demoUrl: string | null;
  category: { slug: string; name: string };
  technologies: { technology: { slug: string; name: string } }[];
  createdAt: string; updatedAt: string;
}
export interface AdminProjectList { items: AdminProjectRow[]; total: number; page: number; pageSize: number; }
export function fetchAdminProjects(page = 1): Promise<AdminProjectList> {
  return adminGet(`/admin/projects?page=${page}&pageSize=20`);
}
export function fetchAdminProject(id: string): Promise<AdminProjectRow> {
  return adminGet(`/admin/projects/${id}`);
}
export function createAdminProject(data: object): Promise<AdminProjectRow> {
  return adminMutate('POST', '/admin/projects', data);
}
export function updateAdminProject(id: string, data: object): Promise<AdminProjectRow> {
  return adminMutate('PUT', `/admin/projects/${id}`, data);
}
export function publishAdminProject(id: string, state: 'PUBLISHED' | 'DRAFT'): Promise<{ id: string; publishState: string }> {
  return adminMutate('PATCH', `/admin/projects/${id}/publish`, { state });
}
export function deleteAdminProject(id: string): Promise<void> {
  return adminMutate('DELETE', `/admin/projects/${id}`);
}

// Admin messages
export interface AdminMessage {
  id: string; name: string; email: string; subject: string;
  message: string; readAt: string | null; archivedAt: string | null; createdAt: string;
}
export interface AdminMessageList { items: AdminMessage[]; total: number; page: number; pageSize: number; }
export function fetchAdminMessages(page = 1, filter?: string): Promise<AdminMessageList> {
  const q = filter ? `&filter=${filter}` : '';
  return adminGet(`/admin/messages?page=${page}&pageSize=20${q}`);
}
export function fetchAdminMessage(id: string): Promise<AdminMessage> {
  return adminGet(`/admin/messages/${id}`);
}
export function patchAdminMessage(id: string, data: { readAt?: Date | null; archivedAt?: Date | null }): Promise<AdminMessage> {
  return adminMutate('PATCH', `/admin/messages/${id}`, data);
}
export function deleteAdminMessage(id: string): Promise<void> {
  return adminMutate('DELETE', `/admin/messages/${id}`);
}

// Admin skills
export function fetchAdminSkills(): Promise<unknown> {
  return adminGet('/admin/skills');
}
export function createAdminSkill(data: object): Promise<unknown> {
  return adminMutate('POST', '/admin/skills', data);
}
export function patchAdminSkill(id: string, data: object): Promise<unknown> {
  return adminMutate('PATCH', `/admin/skills/${id}`, data);
}
export function deleteAdminSkill(id: string): Promise<void> {
  return adminMutate('DELETE', `/admin/skills/${id}`);
}

// Admin journey
export function fetchAdminJourney(): Promise<unknown[]> {
  return adminGet('/admin/journey');
}
export function createAdminMilestone(data: object): Promise<unknown> {
  return adminMutate('POST', '/admin/journey', data);
}
export function updateAdminMilestone(id: string, data: object): Promise<unknown> {
  return adminMutate('PUT', `/admin/journey/${id}`, data);
}
export function deleteAdminMilestone(id: string): Promise<void> {
  return adminMutate('DELETE', `/admin/journey/${id}`);
}

// Admin profile
export function fetchAdminProfile(): Promise<unknown> {
  return adminGet('/admin/profile');
}
export function updateAdminProfile(data: object): Promise<unknown> {
  return adminMutate('PUT', '/admin/profile', data);
}
