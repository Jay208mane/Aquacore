import { Router } from 'express';
import {
  createTeam,
  deleteTeam,
  getTeams,
  updateTeam,
} from '../controllers/teamController.js';
import { requireAdmin } from '../middleware/adminAuth.js';

const router = Router();

router.get('/', getTeams);
router.post('/', requireAdmin, createTeam);
router.put('/:id', requireAdmin, updateTeam);
router.delete('/:id', requireAdmin, deleteTeam);

export default router;
