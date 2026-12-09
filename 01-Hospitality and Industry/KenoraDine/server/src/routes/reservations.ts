import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import Reservation from '../models/Reservation.js';
const router = Router();
const memoryReservations: Array<{ id:string; name:string; email:string; date:Date; guests:number; notes:string; status:string }> = [];
const reservationInput = z.object({ name:z.string().trim().min(2).max(100), email:z.string().email().max(254), date:z.coerce.date().refine(date=>date>=new Date(new Date().setHours(0,0,0,0)),'Date must be today or later'), guests:z.coerce.number().int().min(1).max(8), notes:z.string().max(500).optional() });
const reservationUpdate = z.object({ status:z.enum(['requested','confirmed','cancelled']) });

router.get('/', async (_req,res,next) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.json({ data:memoryReservations.slice(0,100), storage:'memory-demo' });
    const reservations = await Reservation.find().sort({ createdAt:-1 }).limit(100).lean();
    return res.json({ data:reservations, storage:'mongodb' });
  } catch (error) { return next(error); }
});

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

router.patch('/:id', async (req,res,next) => {
  try {
    const { status } = reservationUpdate.parse(req.body);
    if (mongoose.connection.readyState !== 1) {
      const reservation = memoryReservations.find(item => item.id === req.params.id);
      if (!reservation) return res.status(404).json({ error:{ message:'Reservation not found' } });
      reservation.status = status;
      return res.json({ data:reservation, storage:'memory-demo' });
    }
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error:{ message:'Reservation not found' } });
    const reservation = await Reservation.findByIdAndUpdate(req.params.id, { status }, { new:true, runValidators:true }).lean();
    if (!reservation) return res.status(404).json({ error:{ message:'Reservation not found' } });
    return res.json({ data:reservation, storage:'mongodb' });
  } catch (error) { return next(error); }
});

router.delete('/:id', async (req,res,next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const index = memoryReservations.findIndex(item => item.id === req.params.id);
      if (index < 0) return res.status(404).json({ error:{ message:'Reservation not found' } });
      memoryReservations.splice(index,1);
      return res.status(204).end();
    }
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error:{ message:'Reservation not found' } });
    const deleted = await Reservation.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error:{ message:'Reservation not found' } });
    return res.status(204).end();
  } catch (error) { return next(error); }
});

export default router;
