// Bahrain is UTC+3 all year (no daylight saving): the same rule the server uses
const BAHRAIN_OFFSET_MS = 3 * 60 * 60 * 1000

// Today's date in Bahrain as 'YYYY-MM-DD'
export const bahrainToday = () =>
  new Date(Date.now() + BAHRAIN_OFFSET_MS).toISOString().slice(0, 10)

// This month in Bahrain as 'YYYY-MM'
export const currentMonth = () => bahrainToday().slice(0, 7)

// '2026-11' moved by +1 gives '2026-12', and '2026-12' by +1 gives '2027-01'
export function shiftMonth(month, delta) {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(Date.UTC(year, monthNumber - 1 + delta, 1)).toISOString().slice(0, 7)
}

// '2026-11' -> 'November 2026'
export const formatMonth = (month) =>
  new Date(`${month}-01T00:00:00.000Z`).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

// '2026-11-02' -> 'Monday, 2 November 2026'
export const formatLongDate = (date) =>
  new Date(`${date}T00:00:00.000Z`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

// 0 = Sunday ... 6 = Saturday: the column where the 1st of the month falls
export const firstWeekday = (month) => new Date(`${month}-01T00:00:00.000Z`).getUTCDay()

// '14:00' -> '2:00 PM'
export function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number)
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const hour = hours % 12 || 12
  return `${hour}:${String(minutes).padStart(2, '0')} ${suffix}`
}
