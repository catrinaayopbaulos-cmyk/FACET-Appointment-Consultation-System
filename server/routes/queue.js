import { Router } from 'express';
import asyncHandler from '../utils/async-handler.js';

export default function queueRoutes(store) {
  const router = Router();

  router.get('/', asyncHandler(async (req, res) => {
    res.json(await store.getQueue());
  }));

  router.post('/call-next', asyncHandler(async (req, res) => {
    res.json(await store.callNext());
  }));

  router.post('/complete', asyncHandler(async (req, res) => {
    const updated = await store.completeCurrent();
    res.json(updated || { ok: true, message: 'No student is being served.' });
  }));

  return router;
}
