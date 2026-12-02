import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { formatPrice } from '../../lib/format.js'

// Asks the price API for an estimate every time the design or henna type changes
export default function PriceEstimate({ designId, hennaType }) {
  const [result, setResult] = useState(null) // { key, estimate, error }

  const requestKey = `${designId}|${hennaType}`
  const loading = !result || result.key !== requestKey

  useEffect(() => {
    let cancelled = false
    const key = `${designId}|${hennaType}`

    api(`/pricing/estimate?design=${designId}&hennaType=${hennaType}`)
      .then((estimate) => {
        if (!cancelled) setResult({ key, estimate, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setResult({ key, estimate: null, error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [designId, hennaType])

  return (
    <div aria-live="polite" className="rounded bg-stone-100 p-3">
      <p className="text-sm text-stone-600">Estimated price</p>

      {loading && <p className="text-stone-600">Calculating...</p>}

      {!loading && result.error && (
        <p role="alert" className="text-sm text-red-800">
          {result.error}
        </p>
      )}

      {!loading && !result.error && (
        <>
          <p className="text-2xl font-bold text-maroon">
            {formatPrice(result.estimate.estimatedPrice)}
          </p>
          <p className="text-xs text-stone-600">
            {formatPrice(result.estimate.basePrice)} base price &times; {result.estimate.multiplier}{' '}
            for {result.estimate.hennaType} henna
          </p>
        </>
      )}
    </div>
  )
}
