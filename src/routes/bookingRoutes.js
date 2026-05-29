import express from 'express';
import {
  createBooking, getBooking,
  getAllBookings, updateBookingStatus, deleteBooking
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Publicly accessible for now, but will link to user if logged in
router.post('/', createBooking);

// Protected routes
router.use(protect);

router.get('/:id', getBooking);

// Admin only
router.use(authorize('admin'));
router.get('/', getAllBookings);
router.put('/:id/status', updateBookingStatus);
router.delete('/:id', deleteBooking);

export default router;
