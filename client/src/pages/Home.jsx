import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../lib/api.js'
import patternLeft from '../assets/hero-pattern-left.webp'
import patternRight from '../assets/hero-pattern-right.webp'

// Small decorative flower used above the hero text and in the section heading
function Flourish({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2c1.2 3.2 3.4 4.6 5 5-1.6.4-3.8 1.8-5 5.2C10.8 8.8 8.6 7.4 7 7c1.6-.4 3.8-1.8 5-5z" />
      <path d="M12 14c.8 2.4 2.4 3.6 4 4-1.6.4-3.2 1.6-4 4-.8-2.4-2.4-3.6-4-4 1.6-.4 3.2-1.6 4-4z" />
    </svg>
  )
}

function Leaf({ className = 'h-5 w-5' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15zM5 19l9-9" />
    </svg>
  )
}

export default function Home() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Runs once when the page opens: ask the API for the categories
  useEffect(() => {
    let cancelled = false // stops updating the page if the visitor has already left

    api('/categories')
      .then((data) => {
        if (!cancelled) setCategories(data.categories)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div>
      <section className="relative overflow-hidden bg-maroon-deep px-4 py-6 text-center text-cream md:py-8">
        <img
          src={patternLeft}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 hidden h-full w-auto max-w-none opacity-40 md:block"
        />
        <img
          src={patternRight}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 hidden h-full w-auto max-w-none opacity-40 md:block"
        />

        <div className="relative z-10">
          <Flourish className="mx-auto h-4 w-4 text-cream/80" />
          <p className="mt-1 text-xs uppercase tracking-[0.3em]">Tradition. Art. Beauty.</p>
          <h1 className="mt-1 font-display text-4xl font-semibold sm:text-5xl">
            Wear Your Story
          </h1>
          <p className="mx-auto mt-2 max-w-xl font-display text-base text-cream/90">
            Elegant henna designs for every occasion.
            <br />
            Personalized artistry that celebrates you.
          </p>
          <Link
            to="/catalog"
            className="mt-4 inline-flex items-center gap-3 rounded bg-cream px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-[0.2em] text-maroon-deep transition-colors hover:bg-white"
          >
            <Leaf className="h-5 w-5" />
            Book Your Appointment
          </Link>
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-center justify-center gap-4 text-maroon-text">
          <span className="h-px w-12 bg-maroon-text/40 sm:w-24" aria-hidden="true" />
          <Flourish className="h-4 w-4" />
          <h2
            id="categories-heading"
            className="font-display text-2xl font-semibold uppercase tracking-[0.2em]"
          >
            Browse by Category
          </h2>
          <Flourish className="h-4 w-4" />
          <span className="h-px w-12 bg-maroon-text/40 sm:w-24" aria-hidden="true" />
        </div>
        <p className="mb-8 mt-1 text-center text-sm text-stone-600">
          Explore our handpicked henna collections
        </p>

        {loading && <p className="text-center text-stone-600">Loading categories...</p>}

        {error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
            {error}
          </p>
        )}

        {!loading && !error && categories.length === 0 && (
          <p className="text-center text-stone-600">No categories yet.</p>
        )}

        {!loading && !error && categories.length > 0 && (
          <ul className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
            {categories.map((category) => (
              <li key={category._id}>
                <Link
                  to={`/catalog?category=${category._id}`}
                  className="block overflow-hidden rounded-xl bg-white shadow-md transition-shadow hover:shadow-lg"
                >
                  <img
                    src={category.imageUrl}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full bg-[#FFFAF3] object-contain"
                  />
                  <p className="flex items-center justify-center gap-2 p-3 text-center font-display text-lg font-semibold text-maroon-text">
                    <Leaf className="h-4 w-4 shrink-0 text-terracotta" />
                    {category.name}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 text-center">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-3 rounded border border-maroon-deep px-8 py-3 font-display text-base font-semibold uppercase tracking-[0.2em] text-maroon-deep transition-colors hover:bg-maroon-deep/5"
          >
            View All Designs
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m9 6 6 6-6 6" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  )
}