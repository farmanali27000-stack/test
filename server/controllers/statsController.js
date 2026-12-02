import Booking from '../models/Booking.js';
import { nowInBahrain } from '../utils/bookingTime.js';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

// Keeps money to 2 decimals
const round2 = (n) => Math.round(n * 100) / 100;

// GET /api/admin/stats?year=2026 (admin only)
export const getStats = async (req, res) => {
  // No year given: use the current year in Bahrain
  const year = Number(req.query.year) || Number(nowInBahrain().date.slice(0, 4));

  const start = new Date(`${year}-01-01T00:00:00.000Z`);
  const end = new Date(`${year + 1}-01-01T00:00:00.000Z`);

  const rows = await Booking.aggregate([
    // Stage 1: only bookings whose appointment falls in this year
    { $match: { appointmentDate: { $gte: start, $lt: end } } },

    // Stage 2: one group per month, with the sums we need
    {
      $group: {
        _id: { $month: '$appointmentDate' }, // 1 = January ... 12 = December
        total: { $sum: 1 },
        cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
        revenue: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$estimatedPrice', 0] },
        },
        expectedRevenue: {
          $sum: { $cond: [{ $in: ['$status', ['pending', 'confirmed']] }, '$estimatedPrice', 0] },
        },
      },
    },
  ]);

  // Months with no bookings are missing from the result, so fill all 12 months in
  const byMonth = new Map(rows.map((row) => [row._id, row]));
  const totals = { bookings: 0, completed: 0, cancelled: 0, revenue: 0, expectedRevenue: 0 };

  const months = MONTH_NAMES.map((label, index) => {
    const row = byMonth.get(index + 1);
    const month = {
      month: index + 1,
      label,
      bookings: row ? row.total - row.cancelled : 0, // cancelled bookings are not counted
      completed: row ? row.completed : 0,
      cancelled: row ? row.cancelled : 0,
      revenue: row ? round2(row.revenue) : 0,
      expectedRevenue: row ? round2(row.expectedRevenue) : 0,
    };

    totals.bookings += month.bookings;
    totals.completed += month.completed;
    totals.cancelled += month.cancelled;
    totals.revenue += month.revenue;
    totals.expectedRevenue += month.expectedRevenue;
    return month;
  });

  totals.revenue = round2(totals.revenue);
  totals.expectedRevenue = round2(totals.expectedRevenue);

  res.json({ year, months, totals });
};
