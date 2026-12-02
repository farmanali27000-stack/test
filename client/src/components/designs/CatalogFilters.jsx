import { useState } from 'react'
import { capitalize } from '../../lib/format.js'

// Must match the occasions the server accepts (the Design model)
const OCCASIONS = ['wedding', 'eid', 'engagement', 'party', 'casual']

const fieldClass =
  'w-full rounded border border-stone-300 bg-white px-3 py-2 focus:border-maroon focus:outline-none focus:ring-1 focus:ring-maroon'
const labelClass = 'mb-1 block text-sm font-medium text-stone-700'

// The filter bar. It does not touch the URL itself: it calls onApply with the new values.
export default function CatalogFilters({ categories, values, onApply }) {
  // Price boxes keep what is typed until "Apply" is pressed
  const [minInput, setMinInput] = useState(values.minPrice)
  const [maxInput, setMaxInput] = useState(values.maxPrice)

  const hasFilters = Object.values(values).some(Boolean)

  function handleSubmit(event) {
    event.preventDefault()
    onApply({ ...values, minPrice: minInput.trim(), maxPrice: maxInput.trim() })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-lg border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
    >
      <div>
        <label htmlFor="filter-category" className={labelClass}>
          Category
        </label>
        <select
          id="filter-category"
          value={values.category}
          onChange={(e) => onApply({ ...values, category: e.target.value })}
          className={fieldClass}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-occasion" className={labelClass}>
          Occasion
        </label>
        <select
          id="filter-occasion"
          value={values.occasion}
          onChange={(e) => onApply({ ...values, occasion: e.target.value })}
          className={fieldClass}
        >
          <option value="">Any occasion</option>
          {OCCASIONS.map((occasion) => (
            <option key={occasion} value={occasion}>
              {capitalize(occasion)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-min" className={labelClass}>
          Min price (BHD)
        </label>
        <input
          id="filter-min"
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          value={minInput}
          onChange={(e) => setMinInput(e.target.value)}
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="filter-max" className={labelClass}>
          Max price (BHD)
        </label>
        <input
          id="filter-max"
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          value={maxInput}
          onChange={(e) => setMaxInput(e.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded bg-maroon px-4 py-2 font-medium text-white hover:bg-red-950"
        >
          Apply
        </button>
        {hasFilters && (
          <button
            type="button"
            onClick={() => onApply({ category: '', occasion: '', minPrice: '', maxPrice: '' })}
            className="rounded border border-maroon px-4 py-2 font-medium text-maroon hover:bg-stone-100"
          >
            Clear
          </button>
        )}
      </div>
    </form>
  )
}
