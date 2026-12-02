// Bahrain is UTC+3 all year (no daylight saving)
const BAHRAIN_OFFSET_MS = 3 * 60 * 60 * 1000;

// "Now" in Bahrain: today's date as 'YYYY-MM-DD' and minutes since midnight
export const nowInBahrain = () => {
  const shifted = new Date(Date.now() + BAHRAIN_OFFSET_MS);
  return {
    date: shifted.toISOString().slice(0, 10),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
};

// Any stored Date -> its calendar day in Bahrain, as 'YYYY-MM-DD'
export const toBahrainDay = (d) =>
  new Date(d.getTime() + BAHRAIN_OFFSET_MS).toISOString().slice(0, 10);

// '14:30' -> 870 (minutes since midnight), so times can be compared as numbers
export const timeToMinutes = (t) => {
  const [hours, minutes] = t.split(':').map(Number);
  return hours * 60 + minutes;
};

// Checks whether a date and time may be booked. Returns a message if not, or null if fine
export const getSlotProblem = (settings, date, time) => {
  const now = nowInBahrain();

  if (date < now.date) return 'Date is in the past';

  const weekday = new Date(`${date}T00:00:00.000Z`).getUTCDay();
  if (!settings.workingDays.includes(weekday)) return 'The artist does not work on this day';

  if (settings.blockedDates.some((d) => toBahrainDay(d) === date)) {
    return 'This date is not available';
  }

  if (!settings.timeSlots.includes(time)) return 'Invalid time slot';

  if (date === now.date && timeToMinutes(time) <= now.minutes) {
    return 'This time has already passed';
  }

  return null;
};

// The exact moment an appointment starts.
// Example: date 2026-11-02 (stored as midnight) + slot '14:00' (Bahrain time) = 11:00 UTC
export const appointmentStart = (appointmentDate, timeSlot) =>
  new Date(appointmentDate.getTime() + timeToMinutes(timeSlot) * 60 * 1000 - BAHRAIN_OFFSET_MS);
