import { Router } from 'express';
import appointmentRoutes from './appointments.js';
import facultyRoutes from './faculty.js';
import availabilityRoutes from './availability.js';
import notificationRoutes from './notifications.js';
import queueRoutes from './queue.js';
import reportRoutes from './reports.js';
import authRoutes from './auth.js';
import { attachUser } from '../middleware/auth.js';

export default function apiRoutes(store) {
  const router = Router();

  router.use(attachUser);

  router.get('/health', (req, res) => res.json({
    ok: true,
    service: 'FACET Appointment Consultation System API',
    driver: store.driver,
    version: '2.0.0'
  }));

  router.use('/appointments', appointmentRoutes(store));
  router.use('/faculty', facultyRoutes(store));
  router.use('/availability', availabilityRoutes(store));
  router.use('/notifications', notificationRoutes(store));
  router.use('/queue', queueRoutes(store));
  router.use('/reports', reportRoutes(store));
  router.use('/auth', authRoutes(store));

  router.get('/session', (req, res) => res.json(req.user || null));

  return router;
}
