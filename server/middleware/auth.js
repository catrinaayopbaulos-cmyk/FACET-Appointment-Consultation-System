/**
 * auth.js - Activity 6
 * Signed session cookie using JWT. The token is HttpOnly, so client-side
 * JavaScript cannot read or modify it; requests send it automatically with
 * credentials: 'same-origin' in the API gateway.
 */
import jwt from 'jsonwebtoken';
import { unauthorized, forbidden } from '../utils/http-error.js';

export const COOKIE_NAME = process.env.SESSION_COOKIE_NAME || 'facet_token';
const SECRET = process.env.JWT_SECRET || 'development-only-secret-change-me';
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: MAX_AGE
};

export function signSession(user) {
  return jwt.sign({
    sub: user.id,
    role: user.role,
    studentId: user.studentId || null,
    facultyId: user.facultyId || null,
    fullName: user.fullName,
    email: user.email
  }, SECRET, { expiresIn: '7d' });
}

export function attachUser(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    req.user = jwt.verify(token, SECRET);
  } catch {
    req.user = null; // expired or tampered cookie is simply anonymous
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return next(unauthorized('Please sign in to continue.'));
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(unauthorized('Please sign in to continue.'));
    if (!roles.includes(req.user.role)) return next(forbidden('Your role cannot perform this action.'));
    next();
  };
}

/** Ownership check used by delete and check-in; shares the rule with logic.js. */
export function requireOwner(req, res, next, appointment) {
  if (!req.user) return next(unauthorized('Please sign in to continue.'));
  if (req.user.role === 'secretary' || req.user.role === 'admin') return next();
  if (req.user.role === 'student' && req.user.studentId === appointment.studentId) return next();
  next(forbidden('You can only change your own appointment.'));
}
