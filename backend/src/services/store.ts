import type {
  ContactInput, ProjectDetail, ProjectQuery, ProjectSummary,
  SkillCategory, JourneyMilestone, Profile,
} from '@portfolio/shared';

/** Data access used by the public API. All methods return only published/visible records. */
export interface PublicStore {
  listProjects(query: ProjectQuery): Promise<{ items: ProjectSummary[]; total: number }>;
  findProject(slug: string): Promise<ProjectDetail | null>;
  listCategories(): Promise<{ slug: string; name: string }[]>;
  listTechnologies(): Promise<{ slug: string; name: string }[]>;
  listSkills(): Promise<SkillCategory[]>;
  listJourney(): Promise<JourneyMilestone[]>;
  getProfile(): Promise<Profile | null>;
  saveMessage(input: ContactInput): Promise<void>;
}
