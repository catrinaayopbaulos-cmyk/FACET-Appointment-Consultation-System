import { Router } from 'express';
import asyncHandler from '../utils/async-handler.js';
import { requireRole } from '../middleware/auth.js';
import { summarizeByOffice } from '../../client/js/modules/logic.js';

export default function reportRoutes(store) {
  const router = Router();

  router.get('/summary', requireRole('secretary', 'admin'), asyncHandler(async (req, res) => {
    const scope = {
      role: req.user.role,
      studentId: req.user.studentId,
      facultyId: req.user.facultyId
    };
    const appointments = await store.listAppointments(scope);
    const rows = summarizeByOffice(appointments);
    res.json({
      rows,
      total: appointments.length,
      fees: rows.reduce((sum, row) => sum + row.fees, 0)
    });
  }));

  return router;
}
