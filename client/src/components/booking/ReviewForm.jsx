import { useId, useState } from 'react'
import StarInput from '../ui/StarInput.jsx'

// The form for reviewing a completed appointment.
// It does not call the API itself: it hands { rating, comment } to onSubmit.
export default function ReviewForm({ designTitle, onSubmit, onClose }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const commentId = useId()

  async function handleSubmit(event) {
    event.preventDefault()

    if (rating === 0) {
      setError('Please choose a rating from 1 to 5 stars')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      await onSubmit({ rating, comment: comment.trim() })
      // On success the card replaces this form with the saved review
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded bg-stone-50 p-4">
      <p className="text-sm font-medium">How was your {designTitle} experience?</p>

      <StarInput value={rating} onChange={setRating} />

      <div>
        <label htmlFor={commentId} className="mb-1 block text-sm font-medium text-stone-700">
          Comment (optional)
        </label>
        <textarea
          id={commentId}
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full rounded border border-stone-300 bg-white px-3 py-2 focus:border-maroon focus:outline-none focus:ring-1 focus:ring-maroon"
        />
      </div>

      {error && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-maroon px-4 py-2 text-sm font-medium text-white hover:bg-red-950 disabled:opacity-60"
        >
          {submitting ? 'Sending...' : 'Submit review'}
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          className="rounded border border-stone-300 px-4 py-2 text-sm hover:bg-stone-200"
        >
          Not now
        </button>
      </div>
    </form>
  )
}
