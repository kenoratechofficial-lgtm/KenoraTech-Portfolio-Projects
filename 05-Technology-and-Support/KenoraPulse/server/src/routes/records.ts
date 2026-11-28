import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import Record from '../models/Record.js';

const router = Router();
const memoryRecords: Array<{ _id:string; title:string; description:string; status:string; createdAt:Date; updatedAt:Date }> = [];
const input = z.object({ title:z.string().trim().min(2).max(120), description:z.string().trim().min(5).max(1000), status:z.string().max(40).optional() });

router.get('/', async (_req,res,next) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.json({ data:memoryRecords.slice(0,100) });
    const records = await Record.find().sort({createdAt:-1}).limit(100).lean();
    return res.json({ data:records });
  } catch (error) { return next(error); }
});

router.post('/', async (req,res,next) => {
  try {
    const data = input.parse(req.body);
    if (mongoose.connection.readyState !== 1) {
      const now = new Date();
      const record = { _id:randomUUID(), ...data, status:data.status || 'New', createdAt:now, updatedAt:now };
      memoryRecords.unshift(record);
      return res.status(201).json({ data:{ id:record._id, title:record.title, status:record.status, storage:'memory-demo' } });
    }
    const record = await Record.create(data);
    return res.status(201).json({ data:{ id:record.id, title:record.title, status:record.status, storage:'mongodb' } });
  } catch (error) { return next(error); }
});
export default router;
