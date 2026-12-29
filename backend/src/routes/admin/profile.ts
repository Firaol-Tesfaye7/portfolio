import { Router } from 'express';
import { z } from 'zod';
import type { PrismaClient } from '@prisma/client';
import { requireAuth } from '../../middleware/auth.js';
import type { AuthService } from '../../services/auth.js';
import type { AuditService } from '../../services/audit.js';

const profileBody = z.object({
  headline:  z.string().trim().min(1).max(200),
  intro:     z.string().trim().min(1).max(500),
  biography: z.string().trim().min(1).max(5000),
  email:     z.string().trim().email().nullable().optional(),
  githubUrl: z.url().nullable().optional(),
  telegram:  z.url().nullable().optional(),
});

export function adminProfileRoutes(db: PrismaClient, auth: AuthService, audit: AuditService): Router {
  const router = Router();
  const guard  = requireAuth(auth);

  router.get('/', guard, async (_req, res) => {
    const profile = await db.profile.findUnique({ where: { id: 1 } });
    if (!profile) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Profile not found' } }); return; }
    res.json(profile);
  });

  router.put('/', guard, async (req, res) => {
    const body = profileBody.safeParse(req.body);
    if (!body.success) { res.status(400).json({ error: { code: 'INVALID_INPUT', message: body.error.issues[0]?.message ?? 'Invalid' } }); return; }

    const profile = await db.profile.upsert({
      where:  { id: 1 },
      update: { ...body.data, email: body.data.email ?? null, githubUrl: body.data.githubUrl ?? null, telegram: body.data.telegram ?? null },
      create: { id: 1, ...body.data, email: body.data.email ?? null, githubUrl: body.data.githubUrl ?? null, telegram: body.data.telegram ?? null },
    });

    await audit.log(req.adminId!, 'UPDATE', 'Profile', '1');
    res.json(profile);
  });

  return router;
}
