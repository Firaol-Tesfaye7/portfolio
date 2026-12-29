import { z } from 'zod';

export const PROJECT_STATUSES = ['COMPLETED', 'IN_PROGRESS', 'ACADEMIC', 'EXPERIMENT', 'CONCEPT'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const contactSchema = z.strictObject({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().max(254).pipe(z.email()),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(5000),
});
export type ContactInput = z.infer<typeof contactSchema>;

export interface HealthResponse {
  status: 'ok';
}

export interface ApiError {
  error: { code: string; message: string };
}

const slug = z.string().regex(/^[a-z0-9-]{1,60}$/);

export const projectQuerySchema = z.strictObject({
  search: z.string().trim().max(100).optional(),
  category: slug.optional(),
  technology: slug.optional(),
  status: z.enum(PROJECT_STATUSES).optional(),
  sort: z.enum(['featured', 'title']).default('featured'),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});
export type ProjectQuery = z.infer<typeof projectQuerySchema>;

export interface Tag {
  slug: string;
  name: string;
}
export interface ProjectSummary {
  slug: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  featured: boolean;
  repositoryUrl: string | null;
  category: Tag;
  technologies: Tag[];
}
export interface ProjectDetail extends ProjectSummary {
  demoUrl: string | null;
  architecture: unknown;
  sections: { kind: string; body: string }[];
  images: { url: string; alt: string }[];
}

/* ── Skills ─────────────────────────────────────────────────────────────── */
export interface Skill {
  id: string;
  name: string;
  sortOrder: number;
}
export interface SkillCategory {
  id: string;
  name: string;
  sortOrder: number;
  skills: Skill[];
}

/* ── Journey ─────────────────────────────────────────────────────────────── */
export interface JourneyMilestone {
  id: string;
  title: string;
  description: string;
  kind: string;
  dateLabel: string | null;
  sortOrder: number;
}

/* ── Profile ─────────────────────────────────────────────────────────────── */
export interface Profile {
  headline: string;
  intro: string;
  biography: string;
  email: string | null;
  githubUrl: string | null;
  telegram: string | null;
}
