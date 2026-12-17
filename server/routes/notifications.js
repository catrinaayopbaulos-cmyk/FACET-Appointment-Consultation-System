import { Router } from 'express';
import asyncHandler from '../utils/async-handler.js';
import { requireAuth } from '../middleware/auth.js';

export default function notificationRoutes(store) {
  const router = Router();
  router.use(requireAuth);

  router.get('/', asyncHandler(async (req, res) => {
    res.json(await store.listNotifications(req.user.id));
  }));

  router.patch('/read', asyncHandler(async (req, res) => {
    await store.markNotificationsRead(req.user.id);
    res.json({ ok: true });
  }));

  return router;
}
