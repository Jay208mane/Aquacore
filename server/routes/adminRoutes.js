import { Router } from 'express';
import { loginAdmin, verifyAdminSession } from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/adminAuth.js';

const router = Router();

router.post('/login', loginAdmin);
router.get('/verify', requireAdmin, verifyAdminSession);

export default router;
