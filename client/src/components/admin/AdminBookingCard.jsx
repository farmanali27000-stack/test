import { useState } from 'react'
import { capitalize, formatPrice } from '../../lib/format.js'
import { formatLongDate, formatTime } from '../../lib/dates.js'
import StatusBadge from '../ui/StatusBadge.jsx'
import ConfirmBox from '../ui/ConfirmBox.jsx'
import ReschedulePanel from './ReschedulePanel.jsx'

// One booking, with the artist's actions. The page supplies onStatus and onReschedule,
// which call the API and throw an error if the server refuses.
export default function AdminBookingCard({ booking, onStatus, onReschedule }) {
  const [panel, setPanel] = useState('') // '', 'cancel' or 'reschedule'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const { design, user } = booking
  const isPending = booking.status === 'pending'
  const isConfirmed = booking.status === 'confirmed'
  const isActive = isPending || isConfirmed

  async function run(action) {
    setError('')
    setBusy(true)
    try {
      await action()
      setPanel('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="overflow-hidden rounded-lg border border-stone-200 bg-white sm:flex">
      {design?.imageUrl && (
        <img
          src={design.imageUrl}
          alt=""
          loading="lazy"
          className="h-40 w-full object-cover sm:h-auto sm:w-36"
        />
      )}

      <div className="flex-1 space-y-2 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold">
              {design?.title ?? 'Design no longer available'}
            </h3>
            <p className="text-xs text-stone-600">
              Reference {booking._id.slice(-8).toUpperCase()}
            </p>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        <p className="font-medium">
          {formatLongDate(booking.appointmentDate.slice(0, 10))} at {formatTime(booking.timeSlot)}
        </p>

        <p className="text-sm text-stone-700">
          Client: {user?.name ?? 'Deleted user'}
          {user?.email && (
            <>
              {' '}
              &middot;{' '}
              <a href={`mailto:${user.email}`} className="text-maroon underline">
                {user.email}
              </a>
            </>
          )}
        </p>

        <p className="text-sm text-stone-600">
          {capitalize(booking.hennaType)} henna &middot; {formatPrice(booking.estimatedPrice)}{' '}
          (estimate)
        </p>
        {booking.occasionDetails && (
          <p className="text-sm text-stone-600">Occasion: {booking.occasionDetails}</p>
        )}
        {booking.specialNotes && (
          <p className="text-sm text-stone-600">Notes: {booking.specialNotes}</p>
        )}

        {/* Cancelled and completed bookings are final: no actions */}
        {isActive && panel === '' && (
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                run(() => onStatus(booking._id, isPending ? 'confirmed' : 'completed'))
              }
              className="rounded bg-maroon px-4 py-2 text-sm font-medium text-white hover:bg-red-950 disabled:opacity-60"
            >
              {busy ? 'Working...' : isPending ? 'Confirm' : 'Mark completed'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setPanel('reschedule')}
              className="rounded border border-maroon px-4 py-2 text-sm font-medium text-maroon hover:bg-stone-100 disabled:opacity-60"
            >
              Reschedule
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setPanel('cancel')}
              className="rounded border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-100 disabled:opacity-60"
            >
              Cancel booking
            </button>
          </div>
        )}

        {isActive && panel === 'cancel' && (
          <ConfirmBox
            message="Cancel this booking? Its time becomes available to other clients. The client is not notified automatically, so let them know yourself."
            confirmLabel="Yes, cancel"
            busy={busy}
            onConfirm={() => run(() => onStatus(booking._id, 'cancelled'))}
            onCancel={() => setPanel('')}
          />
        )}

        {isActive && panel === 'reschedule' && (
          <ReschedulePanel
            onSubmit={async (values) => {
              await onReschedule(booking._id, values)
              setPanel('')
            }}
            onClose={() => setPanel('')}
          />
        )}

        {error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
      </div>
    </li>
  )
}
