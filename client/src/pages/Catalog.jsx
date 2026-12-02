import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../lib/api.js'
import DesignCard from '../components/designs/DesignCard.jsx'
import CatalogFilters from '../components/designs/CatalogFilters.jsx'

// Turns the filters into "?category=...&occasion=..." (only the ones that are set)
function toQueryString(values) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value)
  }
  const text = params.toString()
  return text ? `?${text}` : ''
}

export default function Catalog() {
  // The filters live in the address bar, so Back, refresh and shared links all work
  const [searchParams, setSearchParams] = useSearchParams()
  const values = {
    category: searchParams.get('category') || '',
    occasion: searchParams.get('occasion') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  }
  const queryString = toQueryString(values)

  const [categories, setCategories] = useState([])
  const [result, setResult] = useState(null) // { queryString, designs, error }

  // Loading = we have no result yet for the filters currently in the address
  const loading = !result || result.queryString !== queryString
  const designs = result?.designs ?? []

  // The category dropdown options: loaded once
  useEffect(() => {
    let cancelled = false
    api('/categories')
      .then((data) => {
        if (!cancelled) setCategories(data.categories)
      })
      .catch(() => {
        // The dropdown just stays empty. The designs request shows any real problem.
      })
    return () => {
      cancelled = true
    }
  }, [])

  // The designs: reloaded every time the filters in the address change
  useEffect(() => {
    let cancelled = false
    api(`/designs${queryString}`)
      .then((data) => {
        if (!cancelled) setResult({ queryString, designs: data.designs, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setResult({ queryString, designs: [], error: err.message })
      })
    return () => {
      cancelled = true
    }
  }, [queryString])

  function applyFilters(next) {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value)
    }
    setSearchParams(params)
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-maroon">Design catalog</h1>

      {/* key: rebuild the filter bar whenever the address changes, so its boxes always match it */}
      <CatalogFilters
        key={queryString}
        categories={categories}
        values={values}
        onApply={applyFilters}
      />

      <div className="mt-6">
        {loading && <p className="text-stone-600">Loading designs...</p>}

        {!loading && result.error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
            {result.error}
          </p>
        )}

        {!loading && !result.error && (
          <>
            <p aria-live="polite" className="mb-3 text-sm text-stone-600">
              {designs.length} {designs.length === 1 ? 'design' : 'designs'}
            </p>

            {designs.length === 0 ? (
              <div className="rounded-lg border border-dashed border-stone-300 p-8 text-center">
                <p className="text-stone-600">No designs match your filters.</p>
                <button
                  type="button"
                  onClick={() => applyFilters({})}
                  className="mt-3 text-maroon underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
              <h2 className="sr-only">Designs</h2>
              <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {designs.map((design) => (
                  <DesignCard key={design._id} design={design} />
                ))}
              </ul>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
