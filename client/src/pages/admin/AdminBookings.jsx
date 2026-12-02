import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../../lib/api.js'
import { capitalize } from '../../lib/format.js'
import AdminBookingCard from '../../components/admin/AdminBookingCard.jsx'

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']

export default function AdminBookings() {
  // The filters live in the address bar, like the catalog, so links and Back work
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') || ''
  const date = searchParams.get('date') || ''
  const filterKey = `${status}|${date}`

  const [result, setResult] = useState(null) // { filterKey, bookings, error }
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState('')

  // Loading only when the FILTERS changed. A refresh after an action swaps the data quietly.
  const loading = !result || result.filterKey !== filterKey

  useEffect(() => {
    let cancelled = false

    const params = new URLSearchParams()
    if (status) params.set('status', status)
    if (date) params.set('date', date)
    const query = params.toString()

    api(`/bookings${query ? `?${query}` : ''}`)
      .then((data) => {
        if (!cancelled) setResult({ filterKey, bookings: data.bookings, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setResult({ filterKey, bookings: [], error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [status, date, filterKey, reloadKey])

  function applyFilters(next) {
    const params = new URLSearchParams()
    if (next.status) params.set('status', next.status)
    if (next.date) params.set('date', next.date)
    setSearchParams(params)
    setNotice('')
  }

  // The two actions below throw if the server refuses: the card shows the message
  async function changeStatus(bookingId, newStatus) {
    const data = await api(`/bookings/${bookingId}/status`, {
      method: 'PATCH',
      body: { status: newStatus },
    })
    setNotice(data.message)
    setReloadKey((value) => value + 1)
  }

  async function reschedule(bookingId, { date: newDate, timeSlot }) {
    const data = await api(`/bookings/${bookingId}/reschedule`, {
      method: 'PATCH',
      body: { date: newDate, timeSlot },
    })
    setNotice(data.message)
    setReloadKey((value) => value + 1)
  }

  const fieldClass = 'w-full rounded border border-stone-300 bg-white px-3 py-2'

  return (
    <div>
      <div className="grid gap-4 rounded-lg border border-stone-200 bg-white p-4 sm:grid-cols-3 sm:items-end">
        <div>
          <label htmlFor="filter-status" className="mb-1 block text-sm font-medium text-stone-700">
            Status
          </label>
          <select
            id="filter-status"
            value={status}
            onChange={(e) => applyFilters({ status: e.target.value, date })}
            className={fieldClass}
          >
            <option value="">All statuses</option>
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {capitalize(item)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-date" className="mb-1 block text-sm font-medium text-stone-700">
            Appointment date
          </label>
          <input
            id="filter-date"
            type="date"
            value={date}
            onChange={(e) => applyFilters({ status, date: e.target.value })}
            className={fieldClass}
          />
        </div>

        {(status || date) && (
          <button
            type="button"
            onClick={() => applyFilters({ status: '', date: '' })}
            className="rounded border border-maroon px-4 py-2 font-medium text-maroon hover:bg-stone-100"
          >
            Clear filters
          </button>
        )}
      </div>

      {notice && (
        <p role="status" className="mt-4 rounded bg-green-50 p-3 text-green-800">
          {notice}
        </p>
      )}

      <div className="mt-6">
        {loading && <p className="text-stone-600">Loading bookings...</p>}

        {!loading && result.error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
            {result.error}
          </p>
        )}

        {!loading && !result.error && (
          <>
            <p aria-live="polite" className="mb-3 text-sm text-stone-600">
              {result.bookings.length} {result.bookings.length === 1 ? 'booking' : 'bookings'},
              sorted by appointment date
            </p>

            {result.bookings.length === 0 ? (
              <p className="rounded-lg border border-dashed border-stone-300 p-8 text-center text-stone-600">
                No bookings match these filters.
              </p>
            ) : (
              <ul className="space-y-4">
                {result.bookings.map((booking) => (
                  <AdminBookingCard
                    key={booking._id}
                    booking={booking}
                    onStatus={changeStatus}
                    onReschedule={reschedule}
                  />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  )
}
