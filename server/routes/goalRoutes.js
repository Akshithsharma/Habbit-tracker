import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createGoal,
  deleteGoal,
  listGoals,
  toggleMilestone,
  updateGoal,
} from '../controllers/goalController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(protect);

router.get('/', listGoals);

router.post('/', [body('title').trim().notEmpty()], validate, createGoal);
router.put('/:id', param('id').isMongoId(), validate, updateGoal);
router.delete('/:id', param('id').isMongoId(), validate, deleteGoal);

router.patch(
  '/:id/milestones',
  [
    param('id').isMongoId(),
    body('milestoneId').isMongoId(),
    body('completed').optional().isBoolean(),
  ],
  validate,
  toggleMilestone
);

export default router;
