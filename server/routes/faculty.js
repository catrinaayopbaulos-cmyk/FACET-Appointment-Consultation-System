import { Router } from 'express';
import asyncHandler from '../utils/async-handler.js';
import { notFound } from '../utils/http-error.js';

export default function facultyRoutes(store) {
  const router = Router();

  router.get('/', asyncHandler(async (req, res) => {
    res.json(await store.listFaculty());
  }));

  router.get('/:id', asyncHandler(async (req, res) => {
    const member = await store.getFaculty(req.params.id);
    if (!member) throw notFound('Faculty member not found.');
    res.json(member);
  }));

  return router;
}
