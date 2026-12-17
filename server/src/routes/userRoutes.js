import { Router } from 'express';
import User from '../models/User.js';
import { protect, allowRoles } from '../middleware/authMiddleware.js';
import { safeUser } from '../utils/token.js';
const router = Router();
router.get('/agents', protect, allowRoles('agent', 'admin'), async (_req, res, next) => {
  try { const users = await User.find({ role: { $in: ['agent', 'admin'] } }); res.json({ users: users.map(safeUser) }); }
  catch (e) { next(e); }
});
router.get('/', protect, allowRoles('admin'), async (_req, res, next) => {
  try { const users = await User.find().sort({ createdAt: -1 }); res.json({ users: users.map(safeUser) }); }
  catch (e) { next(e); }
});
router.patch('/:id/role', protect, allowRoles('admin'), async (req, res, next) => {
  try {
    if (!['customer', 'agent', 'admin'].includes(req.body.role)) return res.status(400).json({ message: 'Invalid role' });
    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: safeUser(user) });
  } catch (e) { next(e); }
});
export default router;
