import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../lib/api.js'
import { useAuth } from '../hooks/useAuth.js'
import BookingCard from '../components/booking/BookingCard.jsx'
import DashboardShell from '../components/layout/DashboardShell.jsx'
import Icon from '../components/ui/Icon.jsx'

export default function Dashboard() {
  const { user } = useAuth()
  const userId = user?.id

  // { userId, upcoming, past, reviews, error }: stored with the user it belongs to
  const [result, setResult] = useState(null)
  const [notice, setNotice] = useState('')

  const loading = !result || result.userId !== userId

  useEffect(() => {
    let cancelled = false

    Promise.all([api('/bookings/mine'), api('/reviews/mine')])
      .then(([bookingData, reviewData]) => {
        if (!cancelled) {
          setResult({
            userId,
            upcoming: bookingData.upcoming,
            past: bookingData.past,
            reviews: reviewData.reviews,
            error: '',
          })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({ userId, upcoming: [], past: [], reviews: [], error: err.message })
        }
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  // booking id -> the review written for it
  const reviewByBooking = new Map((result?.reviews ?? []).map((review) => [review.booking, review]))

  // Called by a card. If it throws, the card shows the message.
  async function cancelBooking(bookingId) {
    const data = await api(`/bookings/${bookingId}/cancel`, { method: 'PATCH' })

    setResult((previous) => {
      const cancelled = previous.upcoming.find((booking) => booking._id === bookingId)
      return {
        ...previous,
        upcoming: previous.upcoming.filter((booking) => booking._id !== bookingId),
        past: cancelled
          ? [{ ...cancelled, status: data.booking.status, canCancel: false }, ...previous.past]
          : previous.past,
      }
    })
    setNotice('Your booking was cancelled. The time is available to other clients again.')
  }

  async function submitReview(bookingId, { rating, comment }) {
    const body = { booking: bookingId, rating }
    if (comment) body.comment = comment

    const data = await api('/reviews', { method: 'POST', body })

    setResult((previous) => ({ ...previous, reviews: [data.review, ...previous.reviews] }))
    setNotice(data.message)
  }

  if (loading) {
    return (
      <DashboardShell>
        <p className="text-stone-600">Loading your bookings...</p>
      </DashboardShell>
    )
  }

  if (result.error) {
    return (
      <DashboardShell>
        <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
          {result.error}
        </p>
      </DashboardShell>
    )
  }

  const { upcoming, past } = result

  return (
    <DashboardShell>
      <h1 className="font-display text-4xl font-semibold text-maroon-text">
        Welcome back, {user.name}
      </h1>
      <div className="mt-3 h-px bg-maroon-text/15" aria-hidden="true" />
      <p className="mt-3 text-stone-600">
        Hi, {user.name}. You have {upcoming.length} upcoming and {past.length} past{' '}
        {past.length === 1 ? 'appointment' : 'appointments'}.
      </p>

      {notice && (
        <p role="status" className="mt-4 rounded bg-green-50 p-3 text-green-800">
          {notice}
        </p>
      )}

      <section aria-labelledby="upcoming-heading" className="mt-8">
        <h2
          id="upcoming-heading"
          className="mb-4 flex items-center gap-2 font-display text-2xl font-semibold text-maroon-text"
        >
          <Icon name="calendar" className="h-6 w-6" />
          Upcoming Appointments
        </h2>

        {upcoming.length === 0 ? (
          <div className="rounded-xl border border-dashed border-maroon-text/30 p-8 text-center">
            <p className="text-stone-600">You have no upcoming appointments.</p>
            <Link to="/catalog" className="mt-3 inline-block text-maroon-text underline">
              Browse designs and book
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 xl:grid-cols-2">
            {upcoming.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                review={reviewByBooking.get(booking._id)}
                upcoming
                onCancel={cancelBooking}
                onReview={submitReview}
              />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="past-heading" className="mt-10">
        <h2
          id="past-heading"
          className="mb-4 font-display text-2xl font-semibold text-maroon-text"
        >
          Past Appointments
        </h2>

        {past.length === 0 ? (
          <p className="rounded-xl border border-dashed border-maroon-text/30 p-6 text-center text-stone-600">
            Completed and cancelled appointments will appear here.
          </p>
        ) : (
          <ul className="grid gap-4 xl:grid-cols-2">
            {past.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                review={reviewByBooking.get(booking._id)}
                upcoming={false}
                onCancel={cancelBooking}
                onReview={submitReview}
              />
            ))}
          </ul>
        )}
      </section>
    </DashboardShell>
  )
}