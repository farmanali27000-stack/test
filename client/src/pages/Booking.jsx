import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../lib/api.js'
import { useAuth } from '../hooks/useAuth.js'
import { capitalize, formatPrice } from '../lib/format.js'
import { formatLongDate, formatTime } from '../lib/dates.js'
import BookingCalendar from '../components/booking/BookingCalendar.jsx'
import SlotPicker from '../components/booking/SlotPicker.jsx'
import PriceEstimate from '../components/booking/PriceEstimate.jsx'

// Must match the henna types the server accepts (server/utils/pricing.js)
const HENNA_TYPES = ['natural', 'black', 'jagua', 'glitter']

const textareaClass =
  'w-full rounded border border-stone-300 bg-white px-3 py-2 focus:border-maroon focus:outline-none focus:ring-1 focus:ring-maroon'

function SummaryRow({ label, value }) {
  return (
    <div className="flex justify-between gap-4 px-4 py-3">
      <dt className="text-stone-600">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}

export default function Booking() {
  const { designId } = useParams()
  const { user } = useAuth()

  // The design being booked
  const [designResult, setDesignResult] = useState(null) // { id, design, error }
  const designLoading = !designResult || designResult.id !== designId

  // What the client has chosen so far
  const [hennaType, setHennaType] = useState('natural')
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [occasionDetails, setOccasionDetails] = useState('')
  const [specialNotes, setSpecialNotes] = useState('')

  // Submitting
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0) // change it to make the calendar and times reload
  const [booking, setBooking] = useState(null) // set once the booking is confirmed

  useEffect(() => {
    let cancelled = false
    api(`/designs/${designId}`)
      .then((data) => {
        if (!cancelled) setDesignResult({ id: designId, design: data.design, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setDesignResult({ id: designId, design: null, error: err.message })
      })
    return () => {
      cancelled = true
    }
  }, [designId])

  function chooseDate(newDate) {
    setDate(newDate)
    setSlot('') // a time chosen on another day no longer applies
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      // The price is NOT sent: the server works it out itself
      const body = { design: designId, hennaType, date, timeSlot: slot }
      if (occasionDetails.trim()) body.occasionDetails = occasionDetails.trim()
      if (specialNotes.trim()) body.specialNotes = specialNotes.trim()

      const data = await api('/bookings', { method: 'POST', body })
      setBooking(data.booking)
    } catch (err) {
      setError(err.status === 401 ? 'Your session has expired. Please log in again.' : err.message)

      // Someone else may have taken the slot: show the real state again
      if (err.status === 409 || err.status === 400) {
        setSlot('')
        setReloadKey((key) => key + 1)
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (designLoading) {
    return <p className="text-stone-600">Loading...</p>
  }

  if (designResult.error) {
    return (
      <section className="py-10 text-center">
        <p role="alert" className="mx-auto max-w-md rounded bg-red-50 p-3 text-red-800">
          {designResult.error}
        </p>
        <Link to="/catalog" className="mt-4 inline-block text-maroon underline">
          Back to the catalog
        </Link>
      </section>
    )
  }

  // The confirmation screen
  if (booking) {
    return (
      <section className="mx-auto max-w-lg">
        <h1 className="text-2xl font-bold text-maroon">Booking received</h1>
        <p className="mt-2 text-stone-600">
          Thank you, {user?.name}. The artist will confirm your appointment soon. We are sending a
          confirmation email to {user?.email}.
        </p>

        <dl className="mt-6 divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
          <SummaryRow label="Reference" value={booking._id.slice(-8).toUpperCase()} />
          <SummaryRow label="Design" value={booking.design.title} />
          <SummaryRow label="Henna type" value={capitalize(booking.hennaType)} />
          <SummaryRow label="Date" value={formatLongDate(booking.appointmentDate.slice(0, 10))} />
          <SummaryRow label="Time" value={formatTime(booking.timeSlot)} />
          <SummaryRow label="Estimated price" value={formatPrice(booking.estimatedPrice)} />
          <SummaryRow label="Status" value={capitalize(booking.status)} />
        </dl>

        <div className="mt-6 flex flex-wrap gap-4">
          <Link
            to="/dashboard"
            className="rounded-lg bg-maroon px-5 py-2 text-white hover:bg-red-950"
          >
            View my bookings
          </Link>
          <Link to="/catalog" className="px-2 py-2 text-maroon underline">
            Browse more designs
          </Link>
        </div>
      </section>
    )
  }

  const { design } = designResult
  const missing = !date ? 'Choose a date' : !slot ? 'Choose a time' : ''

  return (
    <div>
      <Link to={`/designs/${design._id}`} className="text-sm text-maroon underline">
        &larr; Back to the design
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-maroon">Book an appointment</h1>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <fieldset>
            <legend className="mb-2 text-lg font-semibold">1. Henna type</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {HENNA_TYPES.map((type) => (
                <label
                  key={type}
                  className="flex cursor-pointer items-center gap-2 rounded border border-stone-300 bg-white p-3 has-[:checked]:border-maroon has-[:checked]:bg-stone-100"
                >
                  <input
                    type="radio"
                    name="hennaType"
                    value={type}
                    checked={hennaType === type}
                    onChange={() => setHennaType(type)}
                    className="accent-maroon"
                  />
                  {capitalize(type)}
                </label>
              ))}
            </div>
          </fieldset>

          <section>
            <h2 className="mb-2 text-lg font-semibold">2. Choose a date</h2>
            <BookingCalendar selectedDate={date} onSelect={chooseDate} reloadKey={reloadKey} />
          </section>

          {date && (
            <section>
              <h2 className="mb-2 text-lg font-semibold">3. Choose a time</h2>
              <SlotPicker
                date={date}
                selectedSlot={slot}
                onSelect={setSlot}
                reloadKey={reloadKey}
              />
            </section>
          )}

          <section>
            <h2 className="mb-2 text-lg font-semibold">4. Details (optional)</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="occasion" className="mb-1 block text-sm font-medium text-stone-700">
                  Occasion
                </label>
                <textarea
                  id="occasion"
                  rows={2}
                  maxLength={500}
                  value={occasionDetails}
                  onChange={(e) => setOccasionDetails(e.target.value)}
                  className={textareaClass}
                />
              </div>
              <div>
                <label htmlFor="notes" className="mb-1 block text-sm font-medium text-stone-700">
                  Special notes
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  maxLength={500}
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  className={textareaClass}
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-1">
          <div className="space-y-4 rounded-lg border border-stone-200 bg-white p-4 lg:sticky lg:top-20">
            <img
              src={design.imageUrl}
              alt=""
              className="aspect-square w-full rounded object-cover"
            />
            <h2 className="text-lg font-semibold">{design.title}</h2>

            <PriceEstimate designId={designId} hennaType={hennaType} />

            <dl className="space-y-1 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-stone-600">Date</dt>
                <dd className="text-right">{date ? formatLongDate(date) : 'Not chosen yet'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-stone-600">Time</dt>
                <dd className="text-right">{slot ? formatTime(slot) : 'Not chosen yet'}</dd>
              </div>
            </dl>

            {error && (
              <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !date || !slot}
              className="w-full rounded-lg bg-maroon py-3 font-medium text-white hover:bg-red-950 disabled:opacity-60"
            >
              {submitting ? 'Booking...' : 'Confirm booking'}
            </button>
            {missing && <p className="text-center text-sm text-stone-600">{missing}</p>}
          </div>
        </aside>
      </form>
    </div>
  )
}
