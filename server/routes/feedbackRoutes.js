import { Router } from 'express';
import {
  createFeedback,
  deleteFeedback,
  getFeedback,
} from '../controllers/feedbackController.js';
import { requireAdmin } from '../middleware/adminAuth.js';

const router = Router();

router.get('/', getFeedback);
router.post('/', createFeedback);
router.delete('/:id', requireAdmin, deleteFeedback);

export default router;
