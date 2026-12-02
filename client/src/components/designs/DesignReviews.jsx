import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import StarRating from '../ui/StarRating.jsx'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Bahrain',
})

// The approved reviews of one design, with the average rating
export default function DesignReviews({ designId }) {
  const [result, setResult] = useState(null) // { id, summary, reviews, error }
  const loading = !result || result.id !== designId

  useEffect(() => {
    let cancelled = false

    api(`/reviews/design/${designId}`)
      .then((data) => {
        if (!cancelled) {
          setResult({ id: designId, summary: data.summary, reviews: data.reviews, error: '' })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({ id: designId, summary: null, reviews: [], error: err.message })
        }
      })

    return () => {
      cancelled = true
    }
  }, [designId])

  return (
    <section aria-labelledby="reviews-heading" className="mt-12">
      <h2 id="reviews-heading" className="text-xl font-semibold">
        Reviews
      </h2>

      {loading && <p className="mt-2 text-stone-600">Loading reviews...</p>}

      {!loading && result.error && (
        <p role="alert" className="mt-2 rounded bg-red-50 p-3 text-red-800">
          {result.error}
        </p>
      )}

      {!loading && !result.error && result.summary.reviewCount === 0 && (
        <p className="mt-2 text-stone-600">
          No reviews yet. Reviews appear after a client completes an appointment and the artist
          approves what they wrote.
        </p>
      )}

      {!loading && !result.error && result.summary.reviewCount > 0 && (
        <>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StarRating value={result.summary.averageRating} size="text-2xl" />
            <span className="text-stone-700">
              {result.summary.averageRating.toFixed(1)} out of 5 &middot;{' '}
              {result.summary.reviewCount} {result.summary.reviewCount === 1 ? 'review' : 'reviews'}
            </span>
          </div>

          <ul className="mt-4 space-y-4">
            {result.reviews.map((review) => (
              <li key={review._id} className="rounded-lg border border-stone-200 bg-white p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StarRating value={review.rating} />
                  <span className="font-medium">{review.user?.name || 'Client'}</span>
                  <span className="text-sm text-stone-600">
                    {dateFormat.format(new Date(review.createdAt))}
                  </span>
                </div>
                {review.comment && <p className="mt-2 text-stone-700">{review.comment}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
