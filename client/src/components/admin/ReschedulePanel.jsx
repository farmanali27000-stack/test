import { useEffect, useId, useState } from 'react'
import { api } from '../../lib/api.js'
import { bahrainToday, formatTime } from '../../lib/dates.js'

// Lets the artist move a booking: pick a date, then one of the free times on that date.
// It hands { date, timeSlot } to onSubmit, which throws if the server refuses.
export default function ReschedulePanel({ onSubmit, onClose }) {
  const dateId = useId()
  const timeId = useId()

  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState(null) // { key, data, error }
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const key = `${date}|${reloadKey}`

  useEffect(() => {
    if (!date) return undefined
    let cancelled = false
    const requestKey = `${date}|${reloadKey}`

    api(`/availability?date=${date}`)
      .then((data) => {
        if (!cancelled) setResult({ key: requestKey, data, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setResult({ key: requestKey, data: null, error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [date, reloadKey])

  // The answer for the date currently chosen (an older answer does not count)
  const current = result && result.key === key ? result : null
  const loading = Boolean(date) && !current
  const isOpen = Boolean(current?.data?.isOpen)
  const freeSlots = isOpen ? current.data.slots.filter((slot) => slot.status === 'free') : []

  function handleDate(event) {
    setDate(event.target.value)
    setTimeSlot('')
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await onSubmit({ date, timeSlot })
      // On success the card closes this panel
    } catch (err) {
      setError(err.message)
      setTimeSlot('')
      setReloadKey((value) => value + 1) // show the real situation again
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded bg-stone-100 p-3">
      <p className="text-sm font-medium">Move this booking to a new date and time</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={dateId} className="mb-1 block text-sm text-stone-700">
            New date
          </label>
          <input
            id={dateId}
            type="date"
            min={bahrainToday()}
            value={date}
            onChange={handleDate}
            className="w-full rounded border border-stone-300 bg-white px-3 py-2"
          />
        </div>

        <div>
          <label htmlFor={timeId} className="mb-1 block text-sm text-stone-700">
            New time
          </label>
          <select
            id={timeId}
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            disabled={freeSlots.length === 0}
            className="w-full rounded border border-stone-300 bg-white px-3 py-2 disabled:bg-stone-100"
          >
            <option value="">Choose a time</option>
            {freeSlots.map((slot) => (
              <option key={slot.time} value={slot.time}>
                {formatTime(slot.time)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p className="text-sm text-stone-600">Loading times...</p>}
      {current?.error && <p className="text-sm text-red-800">{current.error}</p>}
      {current?.data && !isOpen && (
        <p className="text-sm text-stone-600">The artist is not available on this day.</p>
      )}
      {isOpen && freeSlots.length === 0 && (
        <p className="text-sm text-stone-600">There are no free times on this day.</p>
      )}

      {error && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting || !date || !timeSlot}
          className="rounded bg-maroon px-4 py-2 text-sm font-medium text-white hover:bg-red-950 disabled:opacity-60"
        >
          {submitting ? 'Moving...' : 'Move booking'}
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          className="rounded border border-stone-300 px-4 py-2 text-sm hover:bg-stone-200"
        >
          Close
        </button>
      </div>
    </form>
  )
}
