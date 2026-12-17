import { Router } from 'express';
import asyncHandler from '../utils/async-handler.js';
import { HttpError } from '../utils/http-error.js';
import { validateLogin, validateRegistration } from '../../client/js/modules/logic.js';

/**
 * Activity 5 version: validates the payloads and returns the demo session.
 * Activity 6 replaces these handlers with bcrypt hashing and a signed cookie.
 */
export default function authRoutes(store) {
  const router = Router();

  router.post('/register', asyncHandler(async (req, res) => {
    const values = validateRegistration(req.body);
    const { password, confirmPassword, ...profile } = values;
    const user = await store.createUser(profile);
    res.status(201).json({ user: { ...user, role: user.role || 'student' } });
  }));

  router.post('/login', asyncHandler(async (req, res) => {
    const values = validateLogin(req.body);
    const user = await store.findUserByEmail(values.email);
    if (!user) throw new HttpError(401, 'No account matches that email.');
    res.json({ user: await store.getSession() });
  }));

  router.post('/logout', (req, res) => res.json({ ok: true }));

  return router;
}
