import type {
  ProjectSummary, ProjectDetail, ProjectQuery,
  SkillCategory, JourneyMilestone, Profile, ContactInput,
} from '@portfolio/shared';

const BASE = '/api';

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
