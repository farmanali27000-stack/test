import { useState } from 'react'
import { Link } from 'react-router'
import { capitalize, formatPrice } from '../../lib/format.js'
import { formatLongDate, formatTime } from '../../lib/dates.js'
import StatusBadge from '../ui/StatusBadge.jsx'
import StarRating from '../ui/StarRating.jsx'
import Icon from '../ui/Icon.jsx'
import ReviewForm from './ReviewForm.jsx'

// One appointment. The dashboard supplies the data and the two actions (onCancel, onReview).
export default function BookingCard({ booking, review, upcoming, onCancel, onReview }) {
  const [confirming, setConfirming] = useState(false) // showing "Are you sure?"
  const [cancelling, setCancelling] = useState(false)
  const [reviewing, setReviewing] = useState(false) // showing the review form
  const [error, setError] = useState('')

  const isActive = booking.status === 'pending' || booking.status === 'confirmed'
  const design = booking.design

  async function handleCancel() {
    setError('')
    setCancelling(true)
    try {
      await onCancel(booking._id)
      // On success the dashboard moves this booking to "Past", so this card goes away
    } catch (err) {
      setError(err.message)
      setCancelling(false)
      setConfirming(false)
    }
  }

  return (
    <li className="flex gap-4 rounded-xl border border-maroon-text/15 bg-white/70 p-4 shadow-sm">
      {design?.imageUrl && (
        <img
          src={design.imageUrl}
          alt=""
          loading="lazy"
          className="h-28 w-28 shrink-0 rounded-lg object-cover sm:h-36 sm:w-36"
        />
      )}

      <div className="min-w-0 flex-1 space-y-2">
        <h3 className="font-display text-2xl font-semibold text-maroon-text">
          {design ? (
            <Link to={`/designs/${design._id}`} className="hover:underline">
              {design.title}
            </Link>
          ) : (
            'Design no longer available'
          )}
        </h3>

        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-stone-700">
          <span className="flex items-center gap-1.5">
            <Icon name="calendar" className="h-4 w-4 text-maroon-text" />
            {formatLongDate(booking.appointmentDate.slice(0, 10))}
          </span>
          <span className="flex items-center gap-1.5">
            <Icon name="clock" className="h-4 w-4 text-maroon-text" />
            {formatTime(booking.timeSlot)}
          </span>
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-sm text-stone-700">
            <Icon name="sparkle" className="h-4 w-4 text-maroon-text" />
            {capitalize(booking.hennaType)} henna &middot; {formatPrice(booking.estimatedPrice)}{' '}
            (estimate)
          </p>
          <StatusBadge status={booking.status} />
        </div>

        {booking.occasionDetails && (
          <p className="text-sm text-stone-600">Occasion: {booking.occasionDetails}</p>
        )}
        {booking.specialNotes && (
          <p className="text-sm text-stone-600">Notes: {booking.specialNotes}</p>
        )}

        {/* Cancelling: only for upcoming, active bookings, and only if the server says it is allowed */}
        {upcoming &&
          isActive &&
          booking.canCancel &&
          (confirming ? (
            <div
              role="group"
              aria-label="Confirm cancellation"
              className="rounded-lg bg-sand/70 p-3"
            >
              <p className="mb-2 text-sm">
                Cancel this appointment? The time will become available to other clients.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={cancelling}
                  className="rounded bg-maroon-deep px-4 py-2 text-sm font-medium text-cream hover:bg-maroon disabled:opacity-60"
                >
                  {cancelling ? 'Cancelling...' : 'Yes, cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  disabled={cancelling}
                  className="rounded border border-maroon-text/40 px-4 py-2 text-sm text-maroon-text hover:bg-white"
                >
                  Keep it
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded border border-maroon-deep px-4 py-2 text-sm font-medium text-maroon-deep hover:bg-maroon-deep/5"
            >
              Cancel booking
            </button>
          ))}

        {upcoming && isActive && !booking.canCancel && (
          <p className="text-sm text-stone-600">
            Online cancellation closes 24 hours before the appointment. Please contact the artist if
            you need to make a change.
          </p>
        )}

        {/* Reviews: only for completed appointments */}
        {booking.status === 'completed' &&
          (review ? (
            <div className="rounded-lg bg-cream p-3">
              <p className="mb-1 text-sm font-medium">Your review</p>
              <StarRating value={review.rating} />
              {review.comment && <p className="mt-1 text-sm">{review.comment}</p>}
              <p className="mt-1 text-xs text-stone-600">
                {review.isApproved
                  ? 'Published on the design page'
                  : 'Waiting for the artist to approve it'}
              </p>
            </div>
          ) : reviewing ? (
            <ReviewForm
              designTitle={design?.title ?? 'appointment'}
              onSubmit={(values) => onReview(booking._id, values)}
              onClose={() => setReviewing(false)}
            />
          ) : (
            <button
              type="button"
              onClick={() => setReviewing(true)}
              className="rounded border border-maroon-deep px-4 py-2 text-sm font-medium text-maroon-deep hover:bg-maroon-deep/5"
            >
              Leave a review
            </button>
          ))}

        {error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
      </div>
    </li>
  )
}