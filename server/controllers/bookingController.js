import Booking from '../models/Booking.js';
import Design from '../models/Design.js';
import { getAvailabilitySettings } from './availabilityController.js';
import { getSlotProblem, appointmentStart } from '../utils/bookingTime.js';
import { calculateEstimate } from '../utils/pricing.js';
import { sendBookingConfirmation, sendAdminBookingNotice } from '../utils/bookingEmail.js';

// POST /api/bookings (logged-in users)
export const createBooking = async (req, res) => {
  // Only these fields are read from the request. Price, status and user are never taken from it
  const { design: designId, hennaType, date, timeSlot, occasionDetails, specialNotes } = req.body;

  // 1. The design must exist and be active
  const design = await Design.findOne({ _id: designId, status: 'active' }).select(
    'title basePrice'
  );
  if (!design) {
    return res.status(404).json({ message: 'Design not found' });
  }

  // 2. The slot must be a real, open, future slot
  const settings = await getAvailabilitySettings();
  const problem = getSlotProblem(settings, date, timeSlot);
  if (problem) {
    return res.status(400).json({ message: problem });
  }

  // 3. The server works out the price
  const { estimatedPrice } = calculateEstimate(design.basePrice, hennaType);

  // 4. Save. The unique index in the database is the real guard against double booking
  try {
    const booking = await Booking.create({
      user: req.user._id,
      design: design._id,
      hennaType,
      appointmentDate: new Date(`${date}T00:00:00.000Z`),
      timeSlot,
      occasionDetails,
      specialNotes,
      estimatedPrice,
    });

    await booking.populate('design', 'title imageUrl');
    res.status(201).json({ message: 'Booking created', booking });

    // Send the email in the background. No await: the client doesn't wait for it
    sendBookingConfirmation(req.user, booking);
    sendAdminBookingNotice(req.user, booking);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: 'This time slot has just been taken. Please choose another time.',
      });
    }
    throw err;
  }
};

const CANCEL_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const ACTIVE_STATUSES = ['pending', 'confirmed'];

// Turns a booking into a plain object with its start time and a "can the client cancel?" flag
const describeBooking = (booking) => {
  const startsAt = appointmentStart(booking.appointmentDate, booking.timeSlot);
  const isActive = ACTIVE_STATUSES.includes(booking.status);
  return {
    ...booking.toObject(),
    startsAt,
    canCancel: isActive && startsAt.getTime() - Date.now() >= CANCEL_WINDOW_MS,
  };
};

// GET /api/bookings/mine (logged-in users): my appointments, split into upcoming and past
export const getMyBookings = async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('design', 'title imageUrl')
    .sort({ appointmentDate: 1, timeSlot: 1 });

  const now = Date.now();
  const upcoming = [];
  const past = [];

  for (const booking of bookings) {
    const item = describeBooking(booking);
    // Upcoming = still active AND the start time is in the future
    const isUpcoming = ACTIVE_STATUSES.includes(booking.status) && item.startsAt.getTime() > now;
    (isUpcoming ? upcoming : past).push(item);
  }

  past.reverse(); // most recent first
  res.json({ upcoming, past });
};

// PATCH /api/bookings/:id/cancel (logged-in users, own bookings only)
export const cancelBooking = async (req, res) => {
  // Searching by id AND owner means other people's bookings simply look "not found"
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  if (booking.status === 'cancelled') {
    return res.status(400).json({ message: 'This booking is already cancelled' });
  }
  if (booking.status === 'completed') {
    return res.status(400).json({ message: 'A completed booking cannot be cancelled' });
  }

  // FR09: cancelling is only allowed at least 24 hours before the appointment
  const startsAt = appointmentStart(booking.appointmentDate, booking.timeSlot);
  if (startsAt.getTime() - Date.now() < CANCEL_WINDOW_MS) {
    return res.status(400).json({
      message: 'Bookings can only be cancelled at least 24 hours before the appointment',
    });
  }

  booking.status = 'cancelled';
  await booking.save();
  await booking.populate('design', 'title imageUrl');

  res.json({ message: 'Booking cancelled', booking });
};

// GET /api/bookings (admin only): every booking, with the client's name and email
// Optional filters: ?status=pending&date=2026-11-02
export const getAllBookings = async (req, res) => {
  const { status, date } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (date) {
    const dayStart = new Date(`${date}T00:00:00.000Z`);
    filter.appointmentDate = {
      $gte: dayStart,
      $lt: new Date(dayStart.getTime() + 24 * 60 * 60 * 1000),
    };
  }

  const bookings = await Booking.find(filter)
    .populate('user', 'name email')
    .populate('design', 'title imageUrl')
    .sort({ appointmentDate: 1, timeSlot: 1 });

  res.json({ count: bookings.length, bookings });
};

// Which status changes are allowed. Cancelled and completed bookings are final
const ALLOWED_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['cancelled', 'completed'],
  cancelled: [],
  completed: [],
};

// PATCH /api/bookings/:id/status (admin only): confirm, cancel or complete
export const updateBookingStatus = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  const { status } = req.body;
  if (!ALLOWED_TRANSITIONS[booking.status].includes(status)) {
    return res.status(400).json({
      message: `A ${booking.status} booking cannot be changed to ${status}`,
    });
  }

  // An appointment cannot be completed before it has started (it would also unlock a review)
  if (
    status === 'completed' &&
    appointmentStart(booking.appointmentDate, booking.timeSlot).getTime() > Date.now()
  ) {
    return res
      .status(400)
      .json({ message: 'This appointment has not started yet, so it cannot be completed' });
  }

  booking.status = status;
  await booking.save();
  await booking.populate([
    { path: 'user', select: 'name email' },
    { path: 'design', select: 'title imageUrl' },
  ]);

  res.json({ message: `Booking ${status}`, booking });
};

// PATCH /api/bookings/:id/reschedule (admin only): move to a new date and time
export const rescheduleBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }
  if (!ACTIVE_STATUSES.includes(booking.status)) {
    return res
      .status(400)
      .json({ message: 'Only pending or confirmed bookings can be rescheduled' });
  }

  const { date, timeSlot } = req.body;
  const newDate = new Date(`${date}T00:00:00.000Z`);

  if (newDate.getTime() === booking.appointmentDate.getTime() && timeSlot === booking.timeSlot) {
    return res.status(400).json({ message: 'The booking is already at this time' });
  }

  const settings = await getAvailabilitySettings();
  const problem = getSlotProblem(settings, date, timeSlot);
  if (problem) {
    return res.status(400).json({ message: problem });
  }

  booking.appointmentDate = newDate;
  booking.timeSlot = timeSlot;

  try {
    await booking.save();
  } catch (err) {
    // The unique index refused: that slot already has an active booking
    if (err.code === 11000) {
      return res.status(409).json({ message: 'That time slot is already booked' });
    }
    throw err;
  }

  await booking.populate([
    { path: 'user', select: 'name email' },
    { path: 'design', select: 'title imageUrl' },
  ]);

  res.json({ message: 'Booking rescheduled', booking });
};
