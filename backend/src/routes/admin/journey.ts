import { Router } from 'express';
import { z } from 'zod';
import type { PrismaClient } from '@prisma/client';
import { requireAuth } from '../../middleware/auth.js';
import type { AuthService } from '../../services/auth.js';
import type { AuditService } from '../../services/audit.js';
import { param } from '../../utils/params.js';

const milestoneBody = z.object({
  title:       z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(2000),
  kind:        z.string().trim().min(1).max(50),
  dateLabel:   z.string().trim().max(50).nullable().optional(),
  sortOrder:   z.number().int().min(0).default(0),
  visible:     z.boolean().default(true),
});

export function adminJourneyRoutes(db: PrismaClient, auth: AuthService, audit: AuditService): Router {
  const router = Router();
  const guard  = requireAuth(auth);

  router.get('/', guard, async (_req, res) => {
    res.json(await db.journeyMilestone.findMany({ orderBy: { sortOrder: 'asc' } }));
  });

  router.post('/', guard, async (req, res) => {
    const body = milestoneBody.safeParse(req.body);
    if (!body.success) { res.status(400).json({ error: { code: 'INVALID_INPUT', message: body.error.issues[0]?.message ?? 'Invalid' } }); return; }
    const m = await db.journeyMilestone.create({ data: { ...body.data, dateLabel: body.data.dateLabel ?? null } });
    await audit.log(req.adminId!, 'CREATE', 'JourneyMilestone', m.id);
    res.status(201).json(m);
  });

  router.put('/:id', guard, async (req, res) => {
    const id = param(req, 'id');
    const body = milestoneBody.safeParse(req.body);
    if (!body.success) { res.status(400).json({ error: { code: 'INVALID_INPUT', message: body.error.issues[0]?.message ?? 'Invalid' } }); return; }
    const existing = await db.journeyMilestone.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Milestone not found' } }); return; }
    const m = await db.journeyMilestone.update({ where: { id }, data: { ...body.data, dateLabel: body.data.dateLabel ?? null } });
    await audit.log(req.adminId!, 'UPDATE', 'JourneyMilestone', m.id);
    res.json(m);
  });

  router.delete('/:id', guard, async (req, res) => {
    const id = param(req, 'id');
    const existing = await db.journeyMilestone.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Milestone not found' } }); return; }
    await db.journeyMilestone.delete({ where: { id } });
    await audit.log(req.adminId!, 'DELETE', 'JourneyMilestone', id);
    res.status(204).send();
  });

  return router;
}
