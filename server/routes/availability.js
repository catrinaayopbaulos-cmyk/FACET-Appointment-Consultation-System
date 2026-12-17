import { Router } from 'express';
import asyncHandler from '../utils/async-handler.js';
import { requireRole } from '../middleware/auth.js';
import { validateAvailability } from '../../client/js/modules/logic.js';

export default function availabilityRoutes(store) {
  const router = Router();

  router.get('/', asyncHandler(async (req, res) => {
    res.json(await store.listAvailability());
  }));

  router.post('/', requireRole('faculty', 'secretary', 'admin'), asyncHandler(async (req, res) => {
    const values = validateAvailability(req.body, new Date());
    const facultyId = req.user.facultyId || Number(req.body.facultyId) || 1;
    const created = await store.createAvailability({ ...values, facultyId });
    res.status(201).json(created);
  }));

  return router;
}
