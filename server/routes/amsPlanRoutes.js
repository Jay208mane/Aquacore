import { Router } from 'express';
import {
  createAMSPlan,
  deleteAMSPlan,
  getAMSPlans,
  updateAMSPlan,
} from '../controllers/amsPlanController.js';
import { requireAdmin } from '../middleware/adminAuth.js';

const router = Router();

router.get('/', getAMSPlans);
router.post('/', requireAdmin, createAMSPlan);
router.put('/:id', requireAdmin, updateAMSPlan);
router.delete('/:id', requireAdmin, deleteAMSPlan);

export default router;
