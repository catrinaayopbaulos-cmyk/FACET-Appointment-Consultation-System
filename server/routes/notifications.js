import { Router } from 'express';
import asyncHandler from '../utils/async-handler.js';

export default function notificationRoutes(store) {
  const router = Router();

  router.get('/', asyncHandler(async (req, res) => {
    res.json(await store.listNotifications());
  }));

  router.patch('/read', asyncHandler(async (req, res) => {
    await store.markNotificationsRead();
    res.json({ ok: true });
  }));

  return router;
}
