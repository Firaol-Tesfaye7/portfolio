import { Router } from 'express';
import { z } from 'zod';
import type { PrismaClient } from '@prisma/client';
import { requireAuth } from '../../middleware/auth.js';
import type { AuthService } from '../../services/auth.js';
import type { AuditService } from '../../services/audit.js';
import { param } from '../../utils/params.js';

const skillBody = z.object({
  name:         z.string().trim().min(1).max(100),
  categoryName: z.string().trim().min(1).max(100),
  sortOrder:    z.number().int().min(0).default(0),
  visible:      z.boolean().default(true),
});

export function adminSkillRoutes(db: PrismaClient, auth: AuthService, audit: AuditService): Router {
  const router = Router();
  const guard  = requireAuth(auth);

  /** GET /api/admin/skills */
  router.get('/', guard, async (_req, res) => {
    const categories = await db.skillCategory.findMany({
      include: { skills: { orderBy: { sortOrder: 'asc' } } },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(categories);
  });

  /** POST /api/admin/skills */
  router.post('/', guard, async (req, res) => {
    const body = skillBody.safeParse(req.body);
    if (!body.success) { res.status(400).json({ error: { code: 'INVALID_INPUT', message: body.error.issues[0]?.message ?? 'Invalid' } }); return; }

    const category = await db.skillCategory.upsert({
      where:  { name: body.data.categoryName },
      update: {},
      create: { name: body.data.categoryName, sortOrder: 0 },
    });

    const skill = await db.skill.upsert({
      where:  { name: body.data.name },
      update: { sortOrder: body.data.sortOrder, visible: body.data.visible, categoryId: category.id },
      create: { name: body.data.name, sortOrder: body.data.sortOrder, visible: body.data.visible, categoryId: category.id },
    });

    await audit.log(req.adminId!, 'UPSERT', 'Skill', skill.id);
    res.status(201).json(skill);
  });

  /** PATCH /api/admin/skills/:id */
  router.patch('/:id', guard, async (req, res) => {
    const id = param(req, 'id');
    const body = skillBody.partial().safeParse(req.body);
    if (!body.success) { res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Invalid patch' } }); return; }

    const existing = await db.skill.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Skill not found' } }); return; }

    let categoryId = existing.categoryId;
    if (body.data.categoryName) {
      const cat = await db.skillCategory.upsert({
        where: { name: body.data.categoryName }, update: {}, create: { name: body.data.categoryName, sortOrder: 0 },
      });
      categoryId = cat.id;
    }

    const skill = await db.skill.update({
      where: { id },
      data: {
        ...(body.data.name      !== undefined && { name:      body.data.name }),
        ...(body.data.sortOrder !== undefined && { sortOrder: body.data.sortOrder }),
        ...(body.data.visible   !== undefined && { visible:   body.data.visible }),
        categoryId,
      },
    });

    await audit.log(req.adminId!, 'UPDATE', 'Skill', skill.id);
    res.json(skill);
  });

  /** DELETE /api/admin/skills/:id */
  router.delete('/:id', guard, async (req, res) => {
    const id = param(req, 'id');
    const existing = await db.skill.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Skill not found' } }); return; }
    await db.skill.delete({ where: { id } });
    await audit.log(req.adminId!, 'DELETE', 'Skill', id);
    res.status(204).send();
  });

  return router;
}
