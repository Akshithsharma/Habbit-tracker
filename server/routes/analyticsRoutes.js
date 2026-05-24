import { Router } from 'express';
import {
  getDashboard,
  getHeatmap,
  getWeeklyConsistency,
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/weekly', getWeeklyConsistency);
router.get('/heatmap', getHeatmap);

export default router;
