import { Router } from 'express';
import bcrypt from 'bcryptjs';
import asyncHandler from '../utils/async-handler.js';
import { HttpError } from '../utils/http-error.js';
import { COOKIE_NAME, cookieOptions, signSession } from '../middleware/auth.js';
import { validateLogin, validateRegistration } from '../../client/js/modules/logic.js';

const publicUser = user => ({
  id: user.id,
  role: user.role,
  studentId: user.studentId || null,
  facultyId: user.facultyId || null,
  fullName: user.fullName,
  email: user.email
});

export default function authRoutes(store) {
  const router = Router();

  router.post('/register', asyncHandler(async (req, res) => {
    const values = validateRegistration(req.body);
    if (await store.findUserByEmail(values.email)) {
      throw new HttpError(409, 'An account with that email already exists.');
    }
    const passwordHash = await bcrypt.hash(values.password, 10);
    const { password, confirmPassword, ...profile } = values;
    const user = await store.createUser({ ...profile, passwordHash });
    res.status(201).json({ user: publicUser(user) });
  }));

  router.post('/login', asyncHandler(async (req, res) => {
    const values = validateLogin(req.body);
    const user = await store.findUserByEmail(values.email);
    if (!user || !(await bcrypt.compare(values.password, user.passwordHash))) {
      throw new HttpError(401, 'Email or password is incorrect.');
    }
    const sessionUser = publicUser(user);
    res.cookie(COOKIE_NAME, signSession(sessionUser), cookieOptions);
    res.json({ user: sessionUser });
  }));

  router.post('/logout', (req, res) => {
    res.clearCookie(COOKIE_NAME, { path: '/' });
    res.json({ ok: true });
  });

  return router;
}
