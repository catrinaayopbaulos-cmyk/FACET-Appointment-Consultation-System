import { Router } from 'express';
import asyncHandler from '../utils/async-handler.js';
import { summarizeByOffice } from '../../client/js/modules/logic.js';

export default function reportRoutes(store) {
  const router = Router();

  router.get('/summary', asyncHandler(async (req, res) => {
    const appointments = await store.listAppointments();
    const rows = summarizeByOffice(appointments);
    res.json({
      rows,
      total: appointments.length,
      fees: rows.reduce((sum, row) => sum + row.fees, 0)
    });
  }));

  return router;
}
