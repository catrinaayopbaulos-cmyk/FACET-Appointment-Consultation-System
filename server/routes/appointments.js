import { Router } from 'express';
import asyncHandler from '../utils/async-handler.js';
import { HttpError, notFound } from '../utils/http-error.js';
import {
  validateAppointment,
  validateStatusTransition
} from '../../client/js/modules/logic.js';

export default function appointmentRoutes(store) {
  const router = Router();

  router.get('/', asyncHandler(async (req, res) => {
    res.json(await store.listAppointments());
  }));

  router.get('/:id', asyncHandler(async (req, res) => {
    const appointment = await store.getAppointment(req.params.id);
    if (!appointment) throw notFound('Appointment not found.');
    res.json(appointment);
  }));

  router.post('/', asyncHandler(async (req, res) => {
    const values = validateAppointment(req.body, new Date());
    const created = await store.createAppointment(values);
    res.status(201).json(created);
  }));

  router.patch('/:id', asyncHandler(async (req, res) => {
    const appointment = await store.getAppointment(req.params.id);
    if (!appointment) throw notFound('Appointment not found.');
    if (!('status' in req.body)) throw new HttpError(400, 'No updatable field was supplied.');
    const status = validateStatusTransition(appointment.status, req.body.status);
    res.json(await store.patchAppointment(req.params.id, { status }));
  }));

  router.post('/:id/check-in', asyncHandler(async (req, res) => {
    res.json(await store.checkIn(req.params.id));
  }));

  router.delete('/:id', asyncHandler(async (req, res) => {
    await store.deleteAppointment(req.params.id);
    res.status(204).end();
  }));

  return router;
}
