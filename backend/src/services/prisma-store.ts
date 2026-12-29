import { Prisma, PrismaClient } from '@prisma/client';
import type { ProjectSummary, SkillCategory, JourneyMilestone, Profile } from '@portfolio/shared';
import type { PublicStore } from './store.js';

const include = {
  category: true,
  technologies: { include: { technology: true } },
} satisfies Prisma.ProjectInclude;

type Row = Prisma.ProjectGetPayload<{ include: typeof include }>;

const toSummary = (p: Row): ProjectSummary => ({
  slug: p.slug,
  title: p.title,
  summary: p.summary,
  status: p.status,
  featured: p.featured,
  repositoryUrl: p.repositoryUrl,
  category: { slug: p.category.slug, name: p.category.name },
  technologies: p.technologies.map((t) => ({ slug: t.technology.slug, name: t.technology.name })),
});

export function createPrismaStore(db: PrismaClient): PublicStore {
  return {
    async listProjects(q) {
      const where: Prisma.ProjectWhereInput = {
        publishState: 'PUBLISHED',
        status: q.status,
        category: q.category ? { slug: q.category } : undefined,
        technologies: q.technology ? { some: { technology: { slug: q.technology } } } : undefined,
        OR: q.search
          ? [
              { title: { contains: q.search, mode: 'insensitive' } },
              { summary: { contains: q.search, mode: 'insensitive' } },
            ]
          : undefined,
      };
      const orderBy: Prisma.ProjectOrderByWithRelationInput[] =
        q.sort === 'title' ? [{ title: 'asc' }] : [{ featured: 'desc' }, { title: 'asc' }];
      const [rows, total] = await db.$transaction([
        db.project.findMany({ where, include, orderBy, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
        db.project.count({ where }),
      ]);
      return { items: rows.map(toSummary), total };
    },

    async findProject(slug) {
      const row = await db.project.findFirst({
        where: { slug, publishState: 'PUBLISHED' },
        include: {
          ...include,
          sections: { orderBy: { sortOrder: 'asc' } },
          images: { orderBy: { sortOrder: 'asc' } },
        },
      });
      if (!row) return null;
      return {
        ...toSummary(row),
        demoUrl: row.demoUrl,
        architecture: row.architecture,
        sections: row.sections.map((s) => ({ kind: s.kind, body: s.body })),
        images: row.images.map((i) => ({ url: i.url, alt: i.alt })),
      };
    },

    async listCategories() {
      return db.projectCategory.findMany({ orderBy: { name: 'asc' } });
    },

    async listTechnologies() {
      const rows = await db.technology.findMany({
        where: { projects: { some: { project: { publishState: 'PUBLISHED' } } } },
        orderBy: { name: 'asc' },
      });
      return rows;
    },

    async listSkills() {
      const categories = await db.skillCategory.findMany({
        where: { skills: { some: { visible: true } } },
        include: { skills: { where: { visible: true }, orderBy: { sortOrder: 'asc' } } },
        orderBy: { sortOrder: 'asc' },
      });
      return categories.map((c): SkillCategory => ({
        id: c.id,
        name: c.name,
        sortOrder: c.sortOrder,
        skills: c.skills.map((s) => ({ id: s.id, name: s.name, sortOrder: s.sortOrder })),
      }));
    },

    async listJourney() {
      const rows = await db.journeyMilestone.findMany({
        where: { visible: true },
        orderBy: { sortOrder: 'asc' },
      });
      return rows.map((m): JourneyMilestone => ({
        id: m.id,
        title: m.title,
        description: m.description,
        kind: m.kind,
        dateLabel: m.dateLabel,
        sortOrder: m.sortOrder,
      }));
    },

    async getProfile() {
      const p = await db.profile.findUnique({ where: { id: 1 } });
      if (!p) return null;
      return {
        headline: p.headline,
        intro: p.intro,
        biography: p.biography,
        email: p.email,
        githubUrl: p.githubUrl,
        telegram: p.telegram,
      };
    },

    async saveMessage(input) {
      await db.contactMessage.create({ data: input });
    },
  };
}
