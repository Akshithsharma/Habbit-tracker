import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  checkIn,
  createHabit,
  deleteHabit,
  getHabitHistory,
  listHabits,
  updateHabit,
} from '../controllers/habitController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(protect);

router.get('/', listHabits);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('frequency').optional().isIn(['daily', 'weekdays', 'weekly']),
  ],
  validate,
  createHabit
);

router.put('/:id', param('id').isMongoId(), validate, updateHabit);
router.delete('/:id', param('id').isMongoId(), validate, deleteHabit);
router.get('/:id/history', param('id').isMongoId(), validate, getHabitHistory);

router.post(
  '/checkin',
  [
    body('habitId').isMongoId().withMessage('Valid habitId required'),
    body('dateKey').optional().matches(/^\d{4}-\d{2}-\d{2}$/),
    body('completed').optional().isBoolean(),
  ],
  validate,
  checkIn
);

export default router;
