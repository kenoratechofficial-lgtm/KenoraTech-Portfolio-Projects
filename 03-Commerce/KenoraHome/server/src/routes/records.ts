import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import RecordModel from '../models/Record.js';

type MemoryRecord = {
  _id: string;
  title: string;
  description: string;
  status: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
};

const router = Router();
const memoryRecords: MemoryRecord[] = [];
const input = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(1000),
  status: z.string().trim().min(1).max(40).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});
const patchInput = input.partial().refine(value => Object.keys(value).length > 0, 'Provide at least one field to update.');

router.get('/', async (_req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.json({ data: memoryRecords.slice(0, 100), storage: 'memory-demo' });
    const records = await RecordModel.find().sort({ createdAt: -1 }).limit(100).lean();
    return res.json({ data: records, storage: 'mongodb' });
  } catch (error) { return next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const data = input.parse(req.body);
    if (mongoose.connection.readyState !== 1) {
      const now = new Date();
      const record: MemoryRecord = { _id: randomUUID(), ...data, status: data.status || 'New', metadata: data.metadata || {}, createdAt: now, updatedAt: now };
      memoryRecords.unshift(record);
      return res.status(201).json({ data: { id: record._id, title: record.title, description: record.description, status: record.status, metadata: record.metadata, storage: 'memory-demo' } });
    }
    const record = await RecordModel.create(data);
    return res.status(201).json({ data: { id: record.id, title: record.title, description: record.description, status: record.status, metadata: record.metadata, storage: 'mongodb' } });
  } catch (error) { return next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const changes = patchInput.parse(req.body);
    if (mongoose.connection.readyState !== 1) {
      const record = memoryRecords.find(item => item._id === req.params.id);
      if (!record) return res.status(404).json({ error: { message: 'Record not found' } });
      Object.assign(record, changes, { updatedAt: new Date() });
      return res.json({ data: record, storage: 'memory-demo' });
    }
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: { message: 'Record not found' } });
    const record = await RecordModel.findByIdAndUpdate(req.params.id, { $set: changes }, { new: true, runValidators: true }).lean();
    if (!record) return res.status(404).json({ error: { message: 'Record not found' } });
    return res.json({ data: record, storage: 'mongodb' });
  } catch (error) { return next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const index = memoryRecords.findIndex(item => item._id === req.params.id);
      if (index < 0) return res.status(404).json({ error: { message: 'Record not found' } });
      memoryRecords.splice(index, 1);
      return res.status(204).end();
    }
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: { message: 'Record not found' } });
    const deleted = await RecordModel.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: { message: 'Record not found' } });
    return res.status(204).end();
  } catch (error) { return next(error); }
});

export default router;
