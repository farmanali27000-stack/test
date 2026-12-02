import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../lib/api.js'
import { capitalize, formatPrice } from '../lib/format.js'
import WishlistButton from '../components/designs/WishlistButton.jsx'
import DesignReviews from '../components/designs/DesignReviews.jsx'

export default function DesignDetail() {
  const { id } = useParams() // the :id part of /designs/:id
  const [result, setResult] = useState(null) // { id, design, error }

  const loading = !result || result.id !== id

  useEffect(() => {
    let cancelled = false
    api(`/designs/${id}`)
      .then((data) => {
        if (!cancelled) setResult({ id, design: data.design, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setResult({ id, design: null, error: err.message })
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return <p className="text-stone-600">Loading design...</p>
  }

  if (result.error) {
    return (
      <section className="py-10 text-center">
        <p role="alert" className="mx-auto max-w-md rounded bg-red-50 p-3 text-red-800">
          {result.error}
        </p>
        <Link to="/catalog" className="mt-4 inline-block text-maroon underline">
          Back to the catalog
        </Link>
      </section>
    )
  }

  const { design } = result

  return (
    <div>
      <Link to="/catalog" className="text-sm text-maroon underline">
        &larr; Back to designs
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <img
          src={design.imageUrl}
          alt={design.title}
          className="w-full rounded-lg border border-stone-200 object-cover"
        />

        <div>
          <h1 className="text-3xl font-bold text-maroon">{design.title}</h1>

          {design.category && (
            <p className="mt-1 text-stone-600">
              Category:{' '}
              <Link
                to={`/catalog?category=${design.category._id}`}
                className="text-maroon underline"
              >
                {design.category.name}
              </Link>
            </p>
          )}

          <p className="mt-4 text-2xl font-semibold">From {formatPrice(design.basePrice)}</p>
          <p className="text-sm text-stone-600">
            The final price depends on the henna type. You will see an estimate when you book.
          </p>

          <p className="mt-4 text-stone-700">{design.description || 'No description yet.'}</p>

          {design.occasions?.length > 0 && (
            <div className="mt-4">
              <h2 className="mb-2 text-sm font-semibold text-stone-700">Good for</h2>
              <ul className="flex flex-wrap gap-2">
                {design.occasions.map((occasion) => (
                  <li key={occasion} className="rounded-full bg-stone-200 px-3 py-1 text-sm">
                    {capitalize(occasion)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {design.tags?.length > 0 && (
            <p className="mt-3 text-sm text-stone-600">
              {design.tags.map((tag) => `#${tag}`).join('  ')}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={`/book/${design._id}`}
              className="inline-block rounded-lg bg-maroon px-6 py-3 font-medium text-white hover:bg-red-950"
            >
              Book this design
            </Link>
            <WishlistButton design={design} showLabel />
            <Link
              to={`/try-on?design=${design._id}`}
              className="inline-block rounded-lg border border-maroon px-5 py-3 font-medium text-maroon hover:bg-stone-100"
            >
              Try it on
            </Link>
          </div>
        </div>
      </div>

      <DesignReviews designId={design._id} />
    </div>
  )
}
