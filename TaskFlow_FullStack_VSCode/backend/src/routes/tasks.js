import { Router } from 'express';
import mongoose from 'mongoose';
import Task from '../models/Task.js';
import requireAuth from '../middleware/auth.js';
const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try { res.json(await Task.find({ user: req.userId }).sort({ createdAt: -1 })); }
  catch (e) { next(e); }
});
router.post('/', async (req, res, next) => {
  try {
    const { title, description, dueDate } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Task title is required.' });
    const task = await Task.create({ user: req.userId, title, description, dueDate: dueDate || null });
    res.status(201).json(task);
  } catch (e) { next(e); }
});
router.patch('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found.' });
    const allowed = ['title', 'description', 'dueDate', 'isCompleted'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (updates.title !== undefined && !updates.title.trim()) return res.status(400).json({ message: 'Title cannot be empty.' });
    const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.userId }, updates, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json(task);
  } catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.status(204).end();
  } catch (e) { next(e); }
});
export default router;
