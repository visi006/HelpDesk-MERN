import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import Ticket from '../models/Ticket.js';
import User from '../models/User.js';
import { protect, allowRoles } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect);
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  next();
};
const populateTicket = (query) => query
  .populate('createdBy', 'name email role')
  .populate('assignedTo', 'name email role')
  .populate('comments.author', 'name role');

router.get('/', async (req, res, next) => {
  try {
    const { status, priority, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (req.user.role === 'customer') filter.createdBy = req.user._id;
    if (req.user.role === 'agent') filter.$or = [{ assignedTo: req.user._id }, { assignedTo: null }];
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) filter.$text = { $search: search };
    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * safeLimit;
    const [tickets, total] = await Promise.all([
      populateTicket(Ticket.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(safeLimit)),
      Ticket.countDocuments(filter)
    ]);
    res.json({ tickets, pagination: { total, page: Number(page), pages: Math.ceil(total / safeLimit) } });
  } catch (e) { next(e); }
});
router.post('/', [
  body('subject').trim().isLength({ min: 4, max: 120 }).withMessage('Subject must be 4–120 characters'),
  body('description').trim().isLength({ min: 10, max: 5000 }).withMessage('Description must be 10–5000 characters'),
  body('category').optional().isIn(['Technical', 'Billing', 'Account', 'General']),
  body('priority').optional().isIn(['Low', 'Medium', 'High', 'Critical'])
], validate, async (req, res, next) => {
  try {
    const ticket = await Ticket.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ ticket: await populateTicket(Ticket.findById(ticket._id)) });
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const ticket = await populateTicket(Ticket.findById(req.params.id));
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (req.user.role === 'customer' && !ticket.createdBy._id.equals(req.user._id)) return res.status(403).json({ message: 'Access denied' });
    if (req.user.role === 'agent' && ticket.assignedTo && !ticket.assignedTo._id.equals(req.user._id)) return res.status(403).json({ message: 'Ticket is assigned to another agent' });
    res.json({ ticket });
  } catch (e) { next(e); }
});
router.patch('/:id', allowRoles('agent', 'admin'), async (req, res, next) => {
  try {
    const allowed = ['status', 'priority', 'assignedTo'];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (updates.assignedTo) {
      const agent = await User.findOne({ _id: updates.assignedTo, role: { $in: ['agent', 'admin'] } });
      if (!agent) return res.status(400).json({ message: 'Assigned user must be an agent or admin' });
    }
    const ticket = await Ticket.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    res.json({ ticket: await populateTicket(Ticket.findById(ticket._id)) });
  } catch (e) { next(e); }
});
router.post('/:id/comments', [body('message').trim().isLength({ min: 1, max: 2000 }).withMessage('Reply must be 1–2000 characters')], validate, async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    const isOwner = ticket.createdBy.equals(req.user._id);
    const isAssigned = ticket.assignedTo?.equals(req.user._id);
    const isStaff = ['agent', 'admin'].includes(req.user.role);
    if (req.user.role === 'customer' && !isOwner) return res.status(403).json({ message: 'Access denied' });
    if (req.user.role === 'agent' && !isAssigned && ticket.assignedTo) return res.status(403).json({ message: 'Ticket is assigned to another agent' });
    if (req.user.role === 'agent' && !ticket.assignedTo) ticket.assignedTo = req.user._id;
    ticket.comments.push({ author: req.user._id, message: req.body.message });
    if (isStaff && ticket.status === 'Open') ticket.status = 'In Progress';
    await ticket.save();
    res.status(201).json({ ticket: await populateTicket(Ticket.findById(ticket._id)) });
  } catch (e) { next(e); }
});
export default router;
