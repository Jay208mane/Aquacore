import { Router } from 'express';
import {
  assignTeamToBooking,
  createBooking,
  deleteBooking,
  getAllBookings,
  getBookingLookup,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { requireAdmin } from '../middleware/adminAuth.js';

const router = Router();

router.get('/', requireAdmin, getAllBookings);
// POST /api/bookings (validates, saves to MongoDB, and sends HTML email receipt)
router.post('/', createBooking);
router.get('/:ticketId', getBookingLookup);
router.patch('/:id', requireAdmin, updateBookingStatus);
router.patch('/:id/assign-team', requireAdmin, assignTeamToBooking);
router.delete('/:id', requireAdmin, deleteBooking);

export default router;
