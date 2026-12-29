import { Router } from 'express';
import { z } from 'zod';
import type { PrismaClient } from '@prisma/client';
import { requireAuth } from '../../middleware/auth.js';
import type { AuthService } from '../../services/auth.js';
import type { AuditService } from '../../services/audit.js';
import { param } from '../../utils/params.js';

const slugify = (s: string) =>
  s.toLowerCase().replace(/#/g, 'sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const projectBody = z.object({
  title:         z.string().trim().min(1).max(200),
  summary:       z.string().trim().min(1).max(1000),
  status:        z.enum(['COMPLETED', 'IN_PROGRESS', 'ACADEMIC', 'EXPERIMENT', 'CONCEPT']),
  publishState:  z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  featured:      z.boolean().default(false),
  repositoryUrl: z.url().nullable().optional(),
  demoUrl:       z.url().nullable().optional(),
  categorySlug:  z.string().trim().min(1),
  technologies:  z.array(z.string().trim().min(1)).default([]),
});

export function adminProjectRoutes(db: PrismaClient, auth: AuthService, audit: AuditService): Router {
  const router = Router();
  const guard  = requireAuth(auth);

  const include = {
    category:     true,
    technologies: { include: { technology: true } },
    sections:     { orderBy: { sortOrder: 'asc' as const } },
    images:       { orderBy: { sortOrder: 'asc' as const } },
  };

  /** GET /api/admin/projects */
  router.get('/', guard, async (req, res) => {
    const page     = Math.max(1, Number(String(req.query['page'] ?? '1')));
    const pageSize = Math.min(50, Math.max(1, Number(String(req.query['pageSize'] ?? '20'))));
    const [items, total] = await db.$transaction([
      db.project.findMany({ include, orderBy: [{ publishState: 'asc' }, { title: 'asc' }], skip: (page - 1) * pageSize, take: pageSize }),
      db.project.count(),
    ]);
    res.json({ items, total, page, pageSize });
  });

  /** GET /api/admin/projects/:id */
  router.get('/:id', guard, async (req, res) => {
    const id = param(req, 'id');
    const project = await db.project.findUnique({ where: { id }, include });
    if (!project) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Project not found' } }); return; }
    res.json(project);
  });

  /** POST /api/admin/projects */
  router.post('/', guard, async (req, res) => {
    const body = projectBody.safeParse(req.body);
    if (!body.success) { res.status(400).json({ error: { code: 'INVALID_INPUT', message: body.error.issues[0]?.message ?? 'Invalid input' } }); return; }
    const { categorySlug, technologies, ...rest } = body.data;

    const category = await db.projectCategory.upsert({
      where: { slug: slugify(categorySlug) },
      update: {},
      create: { slug: slugify(categorySlug), name: categorySlug },
    });

    const slug = slugify(rest.title);
    const project = await db.project.create({
      data: {
        ...rest,
        slug,
        repositoryUrl: rest.repositoryUrl ?? null,
        demoUrl: rest.demoUrl ?? null,
        categoryId: category.id,
        technologies: {
          create: technologies.map((name) => ({
            technology: { connectOrCreate: { where: { slug: slugify(name) }, create: { slug: slugify(name), name } } },
          })),
        },
      },
      include,
    });

    await audit.log(req.adminId!, 'CREATE', 'Project', project.id);
    res.status(201).json(project);
  });

  /** PUT /api/admin/projects/:id */
  router.put('/:id', guard, async (req, res) => {
    const id = param(req, 'id');
    const body = projectBody.safeParse(req.body);
    if (!body.success) { res.status(400).json({ error: { code: 'INVALID_INPUT', message: body.error.issues[0]?.message ?? 'Invalid input' } }); return; }
    const { categorySlug, technologies, ...rest } = body.data;

    const existing = await db.project.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Project not found' } }); return; }

    const category = await db.projectCategory.upsert({
      where: { slug: slugify(categorySlug) },
      update: {},
      create: { slug: slugify(categorySlug), name: categorySlug },
    });

    await db.projectTechnology.deleteMany({ where: { projectId: id } });

    const project = await db.project.update({
      where: { id },
      data: {
        ...rest,
        repositoryUrl: rest.repositoryUrl ?? null,
        demoUrl: rest.demoUrl ?? null,
        categoryId: category.id,
        technologies: {
          create: technologies.map((name) => ({
            technology: { connectOrCreate: { where: { slug: slugify(name) }, create: { slug: slugify(name), name } } },
          })),
        },
      },
      include,
    });

    await audit.log(req.adminId!, 'UPDATE', 'Project', project.id);
    res.json(project);
  });

  /** PATCH /api/admin/projects/:id/publish */
  router.patch('/:id/publish', guard, async (req, res) => {
    const id = param(req, 'id');
    const state = z.enum(['DRAFT', 'PUBLISHED']).safeParse(req.body?.state);
    if (!state.success) { res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'state must be DRAFT or PUBLISHED' } }); return; }
    const project = await db.project.update({ where: { id }, data: { publishState: state.data } });
    await audit.log(req.adminId!, state.data === 'PUBLISHED' ? 'PUBLISH' : 'UNPUBLISH', 'Project', project.id);
    res.json({ id: project.id, publishState: project.publishState });
  });

  /** DELETE /api/admin/projects/:id */
  router.delete('/:id', guard, async (req, res) => {
    const id = param(req, 'id');
    const existing = await db.project.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Project not found' } }); return; }
    await db.project.delete({ where: { id } });
    await audit.log(req.adminId!, 'DELETE', 'Project', id);
    res.status(204).send();
  });

  return router;
}
