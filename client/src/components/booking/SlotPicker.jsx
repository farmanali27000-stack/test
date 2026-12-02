import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { formatLongDate, formatTime } from '../../lib/dates.js'

// The times of one day. Free times are buttons, taken or passed times are greyed out.
export default function SlotPicker({ date, selectedSlot, onSelect, reloadKey }) {
  const [result, setResult] = useState(null) // { key, data, error }

  const requestKey = `${date}|${reloadKey}`
  const loading = !result || result.key !== requestKey

  useEffect(() => {
    let cancelled = false
    const key = `${date}|${reloadKey}`

    api(`/availability?date=${date}`)
      .then((data) => {
        if (!cancelled) setResult({ key, data, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setResult({ key, data: null, error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [date, reloadKey])

  return (
    <div>
      <p className="mb-3 text-sm text-stone-600">
        Times on <strong>{formatLongDate(date)}</strong>
      </p>

      {loading && <p className="text-stone-600">Loading times...</p>}

      {!loading && result.error && (
        <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
          {result.error}
        </p>
      )}

      {!loading && !result.error && !result.data.isOpen && (
        <p className="rounded bg-stone-100 p-3 text-stone-600">
          The artist is not available on this day. Please choose another date.
        </p>
      )}

      {!loading && !result.error && result.data.isOpen && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {result.data.slots.map((slot) => {
            const free = slot.status === 'free'
            const selected = slot.time === selectedSlot
            return (
              <li key={slot.time}>
                <button
                  type="button"
                  disabled={!free}
                  onClick={() => onSelect(slot.time)}
                  aria-pressed={selected}
                  className={`w-full rounded border px-3 py-3 text-sm font-medium ${
                    selected
                      ? 'border-maroon bg-maroon text-white'
                      : free
                        ? 'border-maroon/40 text-maroon hover:bg-stone-100'
                        : 'border-stone-200 bg-stone-100 text-stone-400'
                  }`}
                >
                  {formatTime(slot.time)}
                  {!free && (
                    <span className="block text-xs font-normal">
                      {slot.status === 'booked' ? 'Booked' : 'Passed'}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
