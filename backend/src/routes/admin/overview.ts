import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { requireAuth } from '../../middleware/auth.js';
import type { AuthService } from '../../services/auth.js';

export function adminOverviewRoutes(db: PrismaClient, auth: AuthService): Router {
  const router = Router();
  const guard  = requireAuth(auth);

  /** GET /api/admin/overview — dashboard statistics from real DB counts */
  router.get('/', guard, async (_req, res) => {
    const [total, published, drafts, messages, unread, recentAudit] = await db.$transaction([
      db.project.count(),
      db.project.count({ where: { publishState: 'PUBLISHED' } }),
      db.project.count({ where: { publishState: 'DRAFT' } }),
      db.contactMessage.count({ where: { archivedAt: null } }),
      db.contactMessage.count({ where: { readAt: null, archivedAt: null } }),
      db.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
    ]);
    res.json({ projects: { total, published, drafts }, messages: { total: messages, unread }, recentActivity: recentAudit });
  });

  return router;
}
