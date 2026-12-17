import { Router } from 'express';
import asyncHandler from '../utils/async-handler.js';
import { HttpError, forbidden, notFound } from '../utils/http-error.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  validateAppointment,
  validateStatusTransition
} from '../../client/js/modules/logic.js';

function assertOwner(user, appointment) {
  if (['secretary', 'admin'].includes(user.role)) return;
  if (user.role === 'student' && user.studentId === appointment.studentId) return;
  throw forbidden('You can only change your own appointment.');
}

export default function appointmentRoutes(store) {
  const router = Router();

  // Public read for the home page counts; signed-in users see only their rows.
  router.get('/', asyncHandler(async (req, res) => {
    const scope = req.user ? {
      role: req.user.role,
      studentId: req.user.studentId,
      facultyId: req.user.facultyId
    } : null;
    res.json(await store.listAppointments(scope));
  }));

  router.get('/:id', requireAuth, asyncHandler(async (req, res) => {
    const appointment = await store.getAppointment(req.params.id);
    if (!appointment) throw notFound('Appointment not found.');
    assertOwner(req.user, appointment);
    res.json(appointment);
  }));

  router.post('/', requireAuth, asyncHandler(async (req, res) => {
    const values = validateAppointment(req.body, new Date());
    const record = { ...values, userId: req.user.id };
    if (req.user.role === 'student') {
      record.studentName = req.user.fullName;
      record.studentId = req.user.studentId;
      record.email = req.user.email;
    }
    res.status(201).json(await store.createAppointment(record));
  }));

  router.patch('/:id', requireRole('secretary', 'admin'), asyncHandler(async (req, res) => {
    const appointment = await store.getAppointment(req.params.id);
    if (!appointment) throw notFound('Appointment not found.');
    if (!('status' in req.body)) throw new HttpError(400, 'No updatable field was supplied.');
    const status = validateStatusTransition(appointment.status, req.body.status);
    res.json(await store.patchAppointment(req.params.id, { status }));
  }));

  router.post('/:id/check-in', requireAuth, asyncHandler(async (req, res) => {
    const appointment = await store.getAppointment(req.params.id);
    if (!appointment) throw notFound('Appointment not found.');
    assertOwner(req.user, appointment);
    res.json(await store.checkIn(req.params.id));
  }));

  router.delete('/:id', requireAuth, asyncHandler(async (req, res) => {
    const appointment = await store.getAppointment(req.params.id);
    if (!appointment) throw notFound('Appointment not found.');
    assertOwner(req.user, appointment);
    await store.deleteAppointment(req.params.id);
    res.status(204).end();
  }));

  return router;
}
