import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import Reservation from '../models/Reservation.js';
const router = Router();
const memoryReservations: Array<{ id:string; name:string; email:string; date:Date; guests:number; notes:string; status:string }> = [];
const reservationInput = z.object({ name:z.string().trim().min(2).max(100), email:z.string().email().max(254), date:z.coerce.date().refine(date=>date>=new Date(new Date().setHours(0,0,0,0)),'Date must be today or later'), guests:z.coerce.number().int().min(1).max(8), notes:z.string().max(500).optional() });
router.post('/', async (req,res,next) => {
  try {
    const input = reservationInput.parse(req.body);
    if (mongoose.connection.readyState !== 1) {
      const reservation = { id:randomUUID(), ...input, notes:input.notes || '', status:'requested' };
      memoryReservations.unshift(reservation);
      return res.status(201).json({ data:{ id:reservation.id, status:reservation.status, date:reservation.date, storage:'memory-demo' } });
    }
    const reservation = await Reservation.create(input);
    return res.status(201).json({ data:{ id:reservation.id, status:reservation.status, date:reservation.date, storage:'mongodb' } });
  } catch (error) { return next(error); }
});
export default router;
