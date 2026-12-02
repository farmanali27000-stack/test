import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import {
  currentMonth,
  firstWeekday,
  formatLongDate,
  formatMonth,
  shiftMonth,
} from '../../lib/dates.js'

const MAX_MONTHS_AHEAD = 6
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function describeDay(day) {
  if (day.status === 'available') {
    return `${day.freeSlots} ${day.freeSlots === 1 ? 'time' : 'times'} free`
  }
  if (day.status === 'full') return 'fully booked'
  if (day.status === 'blocked') return 'not available'
  if (day.status === 'past') return 'in the past'
  return 'closed'
}

function dayClass(status, selected) {
  const base =
    'flex h-14 w-full flex-col items-center justify-center rounded border text-sm transition-colors'
  if (selected) return `${base} border-maroon bg-maroon text-white`
  if (status === 'available') {
    return `${base} border-maroon/40 text-maroon hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-maroon`
  }
  if (status === 'full') return `${base} border-stone-200 bg-stone-100 text-stone-400`
  return `${base} border-transparent text-stone-300`
}

// A month calendar. It does not decide anything: it calls onSelect(date) when a free day is clicked.
export default function BookingCalendar({ selectedDate, onSelect, reloadKey }) {
  const startMonth = currentMonth()
  const lastMonth = shiftMonth(startMonth, MAX_MONTHS_AHEAD)

  const [month, setMonth] = useState(startMonth)
  const [result, setResult] = useState(null) // { key, days, error }

  const requestKey = `${month}|${reloadKey}`
  const loading = !result || result.key !== requestKey

  useEffect(() => {
    let cancelled = false
    const key = `${month}|${reloadKey}`

    api(`/availability/month?month=${month}`)
      .then((data) => {
        if (!cancelled) setResult({ key, days: data.days, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setResult({ key, days: [], error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [month, reloadKey])

  const arrowClass =
    'rounded p-2 text-xl leading-none text-maroon hover:bg-stone-100 disabled:text-stone-300 disabled:hover:bg-transparent'

  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, -1))}
          disabled={month <= startMonth}
          aria-label="Previous month"
          className={arrowClass}
        >
          &lsaquo;
        </button>
        <h3 aria-live="polite" className="font-semibold">
          {formatMonth(month)}
        </h3>
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, 1))}
          disabled={month >= lastMonth}
          aria-label="Next month"
          className={arrowClass}
        >
          &rsaquo;
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-stone-600" aria-hidden="true">
        {WEEKDAYS.map((weekday) => (
          <div key={weekday}>{weekday}</div>
        ))}
      </div>

      {loading && <p className="py-8 text-center text-stone-600">Loading calendar...</p>}

      {!loading && result.error && (
        <p role="alert" className="mt-2 rounded bg-red-50 p-3 text-sm text-red-800">
          {result.error}
        </p>
      )}

      {!loading && !result.error && (
        <div className="mt-1 grid grid-cols-7 gap-1">
          {/* Empty cells so the 1st of the month sits under the right weekday */}
          {Array.from({ length: firstWeekday(month) }, (_, index) => (
            <div key={`blank-${index}`} />
          ))}

          {result.days.map((day) => {
            const selected = day.date === selectedDate
            return (
              <button
                key={day.date}
                type="button"
                disabled={day.status !== 'available'}
                onClick={() => onSelect(day.date)}
                aria-pressed={selected}
                aria-label={`${formatLongDate(day.date)}, ${describeDay(day)}`}
                className={dayClass(day.status, selected)}
              >
                <span className="font-medium">{Number(day.date.slice(8))}</span>
                <span className="text-[10px] leading-tight">
                  {day.status === 'available' && `${day.freeSlots} free`}
                  {day.status === 'full' && 'Full'}
                </span>
              </button>
            )
          })}
        </div>
      )}

      <p className="mt-3 text-xs text-stone-600">
        Days that are greyed out are closed, fully booked or in the past.
      </p>
    </div>
  )
}
