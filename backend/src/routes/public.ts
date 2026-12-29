import { Router } from 'express';
import { contactSchema, projectQuerySchema } from '@portfolio/shared';
import { rateLimit } from '../middleware/rate-limit.js';
import type { PublicStore } from '../services/store.js';

export function publicRoutes(store: PublicStore, webOrigin: string) {
  const router = Router();

  router.get('/projects', async (req, res) => {
    const query = projectQuerySchema.safeParse(req.query);
    if (!query.success) {
      res.status(400).json({ error: { code: 'INVALID_QUERY', message: 'Invalid filter or page value' } });
      return;
    }
    const { items, total } = await store.listProjects(query.data);
    res.json({ items, total, page: query.data.page, pageSize: query.data.pageSize });
  });

  router.get('/projects/:slug', async (req, res) => {
    const project = await store.findProject(String(req.params.slug));
    if (!project) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Project not found' } });
      return;
    }
    res.json(project);
  });

  router.post('/contact', rateLimit(5, 15 * 60_000), async (req, res) => {
    const origin = req.get('origin');
    if (origin && origin !== webOrigin) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Origin not allowed' } });
      return;
    }
    const input = contactSchema.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Check the form fields and try again' } });
      return;
    }
    // Success is reported only after the message is stored.
    await store.saveMessage(input.data);
    res.status(201).json({ received: true });
  });

  return router;
}
