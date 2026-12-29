import { Router } from 'express';
import { z } from 'zod';
import type { PrismaClient } from '@prisma/client';
import { requireAuth } from '../../middleware/auth.js';
import type { AuthService } from '../../services/auth.js';
import type { AuditService } from '../../services/audit.js';
import { param } from '../../utils/params.js';

export function adminMessageRoutes(db: PrismaClient, auth: AuthService, audit: AuditService): Router {
  const router = Router();
  const guard  = requireAuth(auth);

  /** GET /api/admin/messages */
  router.get('/', guard, async (req, res) => {
    const page     = Math.max(1, Number(String(req.query['page'] ?? '1')));
    const pageSize = Math.min(50, Math.max(1, Number(String(req.query['pageSize'] ?? '20'))));
    const filter   = req.query['filter'] as string | undefined; // 'unread' | 'archived'

    const where =
      filter === 'unread'   ? { readAt: null, archivedAt: null } :
      filter === 'archived' ? { archivedAt: { not: null } } :
      { archivedAt: null };

    const [items, total] = await db.$transaction([
      db.contactMessage.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
      db.contactMessage.count({ where }),
    ]);
    res.json({ items, total, page, pageSize });
  });

  /** GET /api/admin/messages/:id */
  router.get('/:id', guard, async (req, res) => {
    const id = param(req, 'id');
    const msg = await db.contactMessage.findUnique({ where: { id } });
    if (!msg) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Message not found' } }); return; }
    if (!msg.readAt) {
      await db.contactMessage.update({ where: { id: msg.id }, data: { readAt: new Date() } });
    }
    res.json(msg);
  });

  /** PATCH /api/admin/messages/:id */
  router.patch('/:id', guard, async (req, res) => {
    const id = param(req, 'id');
    const body = z.object({
      readAt:     z.coerce.date().nullable().optional(),
      archivedAt: z.coerce.date().nullable().optional(),
    }).safeParse(req.body);
    if (!body.success) { res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Invalid patch body' } }); return; }

    const existing = await db.contactMessage.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Message not found' } }); return; }

    const updated = await db.contactMessage.update({
      where: { id },
      data: {
        ...(body.data.readAt !== undefined     && { readAt:     body.data.readAt }),
        ...(body.data.archivedAt !== undefined && { archivedAt: body.data.archivedAt }),
      },
    });
    await audit.log(req.adminId!, 'UPDATE', 'ContactMessage', updated.id);
    res.json(updated);
  });

  /** DELETE /api/admin/messages/:id */
  router.delete('/:id', guard, async (req, res) => {
    const id = param(req, 'id');
    const existing = await db.contactMessage.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Message not found' } }); return; }
    await db.contactMessage.delete({ where: { id } });
    await audit.log(req.adminId!, 'DELETE', 'ContactMessage', id);
    res.status(204).send();
  });

  return router;
}
