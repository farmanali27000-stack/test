import Availability from '../models/Availability.js';
import Booking from '../models/Booking.js';
import { nowInBahrain, toBahrainDay, timeToMinutes } from '../utils/bookingTime.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// There is only ONE settings document. Create it from the model defaults on first use
export const getAvailabilitySettings = async () => {
  let settings = await Availability.findOne();
  if (!settings) settings = await Availability.create({});
  return settings;
};

// GET /api/availability?date=2026-11-05 (public)
export const getSlotsForDate = async (req, res) => {
  const { date } = req.query; // 'YYYY-MM-DD', already checked by the validator
  const now = nowInBahrain();

  // Text dates in this format can be compared directly: '2026-11-04' < '2026-11-05'
  if (date < now.date) {
    return res.status(400).json({ message: 'Date is in the past' });
  }

  const settings = await getAvailabilitySettings();

  const dayStart = new Date(`${date}T00:00:00.000Z`);
  const dayEnd = new Date(dayStart.getTime() + DAY_MS);
  const weekday = dayStart.getUTCDay(); // 0 = Sunday ... 6 = Saturday

  if (!settings.workingDays.includes(weekday)) {
    return res.json({ date, isOpen: false, reason: 'closed', slots: [] });
  }

  const isBlocked = settings.blockedDates.some((d) => toBahrainDay(d) === date);
  if (isBlocked) {
    return res.json({ date, isOpen: false, reason: 'blocked', slots: [] });
  }

  // Every booking on that day that has not been cancelled takes its slot
  const bookings = await Booking.find({
    appointmentDate: { $gte: dayStart, $lt: dayEnd },
    status: { $ne: 'cancelled' },
  }).select('timeSlot');
  const bookedTimes = new Set(bookings.map((b) => b.timeSlot));

  const slots = [...settings.timeSlots].sort().map((time) => {
    let status = 'free';
    if (bookedTimes.has(time)) {
      status = 'booked';
    } else if (date === now.date && timeToMinutes(time) <= now.minutes) {
      status = 'past'; // this time has already gone today
    }
    return { time, status };
  });

  res.json({ date, isOpen: true, slots });
};

// GET /api/availability/month?month=2026-11 (public): one status per day, for drawing a calendar
export const getMonthAvailability = async (req, res) => {
  const { month } = req.query; // 'YYYY-MM', already checked by the validator
  const [year, monthNumber] = month.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();

  const monthStart = new Date(Date.UTC(year, monthNumber - 1, 1));
  const monthEnd = new Date(Date.UTC(year, monthNumber, 1));

  const now = nowInBahrain();
  const settings = await getAvailabilitySettings();

  // Every active booking in the month (cancelled ones free their slot)
  const bookings = await Booking.find({
    appointmentDate: { $gte: monthStart, $lt: monthEnd },
    status: { $ne: 'cancelled' },
  }).select('appointmentDate timeSlot');

  // 'YYYY-MM-DD' -> the set of time slots already taken that day
  const takenByDay = new Map();
  for (const booking of bookings) {
    const day = booking.appointmentDate.toISOString().slice(0, 10);
    if (!takenByDay.has(day)) takenByDay.set(day, new Set());
    takenByDay.get(day).add(booking.timeSlot);
  }

  const blockedDays = new Set(settings.blockedDates.map((d) => toBahrainDay(d)));
  const slotTimes = [...settings.timeSlots].sort();

  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${month}-${String(d).padStart(2, '0')}`;
    const weekday = new Date(`${date}T00:00:00.000Z`).getUTCDay();

    let status;
    let freeSlots = 0;

    if (date < now.date) {
      status = 'past';
    } else if (!settings.workingDays.includes(weekday)) {
      status = 'closed';
    } else if (blockedDays.has(date)) {
      status = 'blocked';
    } else {
      const taken = takenByDay.get(date) ?? new Set();
      freeSlots = slotTimes.filter(
        (time) => !taken.has(time) && !(date === now.date && timeToMinutes(time) <= now.minutes)
      ).length;
      status = freeSlots > 0 ? 'available' : 'full';
    }

    days.push({ date, status, freeSlots });
  }

  res.json({ month, days });
};
