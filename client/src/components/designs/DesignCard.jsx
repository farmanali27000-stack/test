import { Link } from 'react-router'
import { formatPrice } from '../../lib/format.js'
import WishlistButton from './WishlistButton.jsx'

// One design in a grid (the catalog and the wishlist).
// lang is optional: only the quiz passes 'ar', so every other page stays English.
export default function DesignCard({ design, lang = 'en' }) {
  const fromLabel = lang === 'ar' ? 'ابتداءً من' : 'From'

  return (
    <li className="relative overflow-hidden rounded-xl bg-white shadow-md transition-shadow hover:shadow-lg">
      {/* Empty alt: the title below already describes the card for screen readers */}
      <img
        src={design.imageUrl}
        alt=""
        loading="lazy"
        className="aspect-[8/5] w-full object-cover"
      />

      <div className="flex items-start justify-between gap-2 px-4 pt-3">
        <h3 className="font-display text-xl font-semibold text-maroon-text">
          {/* The ::after layer makes the whole card clickable, while the heart stays separate */}
          <Link
            to={`/designs/${design._id}`}
            className="after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-maroon-deep"
          >
            {design.title}
          </Link>
        </h3>

        {/* A sibling of the link, not inside it: a button inside a link is invalid HTML */}
        <div className="relative z-10 -mr-2 -mt-1">
          <WishlistButton design={design} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 px-4 pb-4 pt-1 text-sm">
        <p className="flex items-center gap-1.5 text-stone-600">
          <svg
            className="h-4 w-4 shrink-0 text-terracotta"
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
          {design.category?.name}
        </p>
        <p className="font-medium text-maroon-text">
          {fromLabel} {formatPrice(design.basePrice)}
        </p>
      </div>
    </li>
  )
}