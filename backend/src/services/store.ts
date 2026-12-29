import type { ContactInput, ProjectDetail, ProjectQuery, ProjectSummary } from '@portfolio/shared';

/** Data access used by the public API. Implementations must return published records only. */
export interface PublicStore {
  listProjects(query: ProjectQuery): Promise<{ items: ProjectSummary[]; total: number }>;
  findProject(slug: string): Promise<ProjectDetail | null>;
  saveMessage(input: ContactInput): Promise<void>;
}
