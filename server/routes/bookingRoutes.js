import express from 'express';
import {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
  updateBookingStatus,
  rescheduleBooking,
} from '../controllers/bookingController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import {
  validate,
  createBookingRules,
  bookingIdRules,
  adminBookingFilterRules,
  bookingStatusRules,
  rescheduleRules,
} from '../middleware/validators.js';

const router = express.Router();

// Clients
router.post('/', protect, createBookingRules, validate, createBooking);
router.get('/mine', protect, getMyBookings);
router.patch('/:id/cancel', protect, bookingIdRules, validate, cancelBooking);

// Admin only
router.get('/', protect, adminOnly, adminBookingFilterRules, validate, getAllBookings);
router.patch(
  '/:id/status',
  protect,
  adminOnly,
  bookingIdRules,
  bookingStatusRules,
  validate,
  updateBookingStatus
);
router.patch(
  '/:id/reschedule',
  protect,
  adminOnly,
  bookingIdRules,
  rescheduleRules,
  validate,
  rescheduleBooking
);

export default router;
