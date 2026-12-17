import { Router } from 'express';
import Ticket from '../models/Ticket.js';
import { protect, allowRoles } from '../middleware/authMiddleware.js';
const router = Router();
router.get('/stats', protect, allowRoles('agent', 'admin'), async (req, res, next) => {
  try {
    const match = req.user.role === 'agent' ? { $or: [{ assignedTo: req.user._id }, { assignedTo: null }] } : {};
    const [total, open, progress, resolved, critical] = await Promise.all([
      Ticket.countDocuments(match), Ticket.countDocuments({ ...match, status: 'Open' }),
      Ticket.countDocuments({ ...match, status: 'In Progress' }), Ticket.countDocuments({ ...match, status: 'Resolved' }),
      Ticket.countDocuments({ ...match, priority: 'Critical', status: { $nin: ['Resolved', 'Closed'] } })
    ]);
    const byCategory = await Ticket.aggregate([{ $match: match }, { $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
    res.json({ stats: { total, open, inProgress: progress, resolved, critical, byCategory } });
  } catch (e) { next(e); }
});
export default router;
