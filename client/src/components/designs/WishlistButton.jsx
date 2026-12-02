import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useWishlist } from '../../hooks/useWishlist.js'

// A heart: outline when not saved, filled when saved
function Heart({ filled }) {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
      />
    </svg>
  )
}

// showLabel = false: a small round heart for cards. showLabel = true: a button with a word beside it.
export default function WishlistButton({ design, showLabel = false }) {
  const { user, loading: authLoading } = useAuth()
  const { isSaved, toggle, loading: listLoading } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const saved = isSaved(design._id)
  const disabled = busy || authLoading || (Boolean(user) && listLoading)

  async function handleClick() {
    setError('')

    // Guests must log in first, and come back to this page afterwards
    if (!user) {
      navigate('/login', { state: { from: location.pathname + location.search } })
      return
    }

    setBusy(true)
    try {
      await toggle(design)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const buttonClass = showLabel
    ? 'inline-flex items-center gap-2 rounded-lg border border-maroon-deep px-5 py-3 font-medium text-maroon-deep hover:bg-maroon-deep/5 disabled:opacity-60'
    : 'flex h-9 w-9 items-center justify-center rounded-full text-maroon-text transition-colors hover:bg-maroon-deep/10 disabled:opacity-60'

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled}
        aria-pressed={saved}
        aria-label={showLabel ? undefined : `Save ${design.title} to wishlist`}
        className={buttonClass}
      >
        <Heart filled={saved} />
        {showLabel && <span>Wishlist</span>}
      </button>

      {error && (
        <span
          role="alert"
          className="absolute right-0 top-full z-10 mt-1 w-max max-w-[14rem] rounded bg-red-50 px-2 py-1 text-xs text-red-800 shadow"
        >
          {error}
        </span>
      )}
    </div>
  )
}