import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import StarRating from '../../components/ui/StarRating.jsx'
import ConfirmBox from '../../components/ui/ConfirmBox.jsx'

const VIEWS = [
  {
    id: 'pending',
    label: 'Waiting for approval',
    query: '?approved=false',
    empty: 'No reviews are waiting for approval.',
  },
  { id: 'approved', label: 'Approved', query: '?approved=true', empty: 'No approved reviews yet.' },
  { id: 'all', label: 'All reviews', query: '', empty: 'There are no reviews yet.' },
]

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Bahrain',
})

function ReviewRow({ review, onApprove, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(action) {
    setError('')
    setBusy(true)
    try {
      await action()
    } catch (err) {
      setError(err.message)
      setConfirming(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="space-y-2 rounded-lg border border-stone-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <StarRating value={review.rating} />
          <span className="font-medium">
            {review.design?.title ?? 'Design no longer available'}
          </span>
        </div>
        <span
          className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
            review.isApproved ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
          }`}
        >
          {review.isApproved ? 'Approved' : 'Waiting for approval'}
        </span>
      </div>

      <p className="text-sm text-stone-600">
        {review.user?.name ?? 'Deleted user'}
        {review.user?.email && <> &middot; {review.user.email}</>} &middot;{' '}
        {dateFormat.format(new Date(review.createdAt))}
      </p>

      {review.comment ? (
        <p className="text-stone-800">{review.comment}</p>
      ) : (
        <p className="text-sm italic text-stone-600">No written comment.</p>
      )}

      {!confirming && (
        <div className="flex flex-wrap gap-2 pt-1">
          {!review.isApproved && (
            <button
              type="button"
              disabled={busy}
              onClick={() => run(() => onApprove(review._id))}
              className="rounded bg-maroon px-4 py-2 text-sm font-medium text-white hover:bg-red-950 disabled:opacity-60"
            >
              {busy ? 'Working...' : 'Approve'}
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirming(true)}
            className="rounded border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-100 disabled:opacity-60"
          >
            Delete
          </button>
        </div>
      )}

      {confirming && (
        <ConfirmBox
          message="Delete this review for good? This cannot be undone."
          confirmLabel="Yes, delete"
          busy={busy}
          onConfirm={() => run(() => onDelete(review._id))}
          onCancel={() => setConfirming(false)}
        />
      )}

      {error && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}
    </li>
  )
}

export default function AdminReviews() {
  const [viewId, setViewId] = useState('pending')
  const [result, setResult] = useState(null) // { viewId, reviews, error }
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState('')

  const view = VIEWS.find((item) => item.id === viewId)
  const loading = !result || result.viewId !== viewId

  useEffect(() => {
    let cancelled = false
    const { query } = VIEWS.find((item) => item.id === viewId)

    api(`/reviews${query}`)
      .then((data) => {
        if (!cancelled) setResult({ viewId, reviews: data.reviews, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setResult({ viewId, reviews: [], error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [viewId, reloadKey])

  // These throw if the server refuses: the row shows the message
  async function approve(id) {
    const data = await api(`/reviews/${id}/approve`, { method: 'PATCH' })
    setNotice(data.message)
    setReloadKey((value) => value + 1)
  }

  async function remove(id) {
    const data = await api(`/reviews/${id}`, { method: 'DELETE' })
    setNotice(data.message)
    setReloadKey((value) => value + 1)
  }

  return (
    <div>
      <div role="group" aria-label="Which reviews to show" className="flex flex-wrap gap-2">
        {VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === viewId}
            onClick={() => {
              setViewId(item.id)
              setNotice('')
            }}
            className={`rounded px-4 py-2 text-sm font-medium ${
              item.id === viewId
                ? 'bg-maroon text-white'
                : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {notice && (
        <p role="status" className="mt-4 rounded bg-green-50 p-3 text-green-800">
          {notice}
        </p>
      )}

      <div className="mt-6">
        {loading && <p className="text-stone-600">Loading reviews...</p>}

        {!loading && result.error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
            {result.error}
          </p>
        )}

        {!loading && !result.error && result.reviews.length === 0 && (
          <p className="rounded-lg border border-dashed border-stone-300 p-8 text-center text-stone-600">
            {view.empty}
          </p>
        )}

        {!loading && !result.error && result.reviews.length > 0 && (
          <ul className="space-y-4">
            {result.reviews.map((review) => (
              <ReviewRow key={review._id} review={review} onApprove={approve} onDelete={remove} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
