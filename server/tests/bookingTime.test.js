import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  appointmentStart,
  getSlotProblem,
  nowInBahrain,
  timeToMinutes,
  toBahrainDay,
} from '../utils/bookingTime.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// A date N days from today in Bahrain, as 'YYYY-MM-DD'
const daysFromNow = (n) =>
  new Date(Date.parse(`${nowInBahrain().date}T00:00:00.000Z`) + n * DAY_MS)
    .toISOString()
    .slice(0, 10);

const settings = (overrides = {}) => ({
  workingDays: [0, 1, 2, 3, 4, 5, 6],
  timeSlots: ['10:00', '12:00', '14:00', '16:00'],
  blockedDates: [],
  ...overrides,
});

test('timeToMinutes converts HH:mm to minutes', () => {
  assert.equal(timeToMinutes('00:00'), 0);
  assert.equal(timeToMinutes('14:30'), 870);
});

test('appointmentStart turns a Bahrain slot into the right UTC moment', () => {
  const start = appointmentStart(new Date('2026-11-02T00:00:00.000Z'), '14:00');
  assert.equal(start.toISOString(), '2026-11-02T11:00:00.000Z');
});

test('toBahrainDay shifts late-UTC times into the next Bahrain day', () => {
  assert.equal(toBahrainDay(new Date('2026-11-02T22:30:00.000Z')), '2026-11-03');
});

test('a free future slot has no problem', () => {
  assert.equal(getSlotProblem(settings(), daysFromNow(3), '12:00'), null);
});

test('past dates are refused', () => {
  assert.equal(getSlotProblem(settings(), daysFromNow(-1), '12:00'), 'Date is in the past');
});

test('closed weekdays are refused', () => {
  const date = daysFromNow(3);
  const weekday = new Date(`${date}T00:00:00.000Z`).getUTCDay();
  const closed = settings({ workingDays: [0, 1, 2, 3, 4, 5, 6].filter((d) => d !== weekday) });
  assert.equal(getSlotProblem(closed, date, '12:00'), 'The artist does not work on this day');
});

test('blocked dates are refused', () => {
  const date = daysFromNow(3);
  const blocked = settings({ blockedDates: [new Date(`${date}T00:00:00.000Z`)] });
  assert.equal(getSlotProblem(blocked, date, '12:00'), 'This date is not available');
});

test('unknown time slots are refused', () => {
  assert.equal(getSlotProblem(settings(), daysFromNow(3), '11:00'), 'Invalid time slot');
});
