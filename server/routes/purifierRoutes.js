import { Router } from 'express';
import {
  createPurifier,
  deletePurifier,
  getPurifiers,
  updatePurifier,
} from '../controllers/purifierController.js';
import { requireAdmin } from '../middleware/adminAuth.js';
import { uploadPurifierImage } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', getPurifiers);
router.post('/', requireAdmin, uploadPurifierImage.single('image'), createPurifier);
router.put('/:id', requireAdmin, uploadPurifierImage.single('image'), updatePurifier);
router.delete('/:id', requireAdmin, deletePurifier);

export default router;
