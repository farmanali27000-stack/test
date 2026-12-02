import { Link } from 'react-router'
import { useWishlist } from '../hooks/useWishlist.js'
import DesignCard from '../components/designs/DesignCard.jsx'

// This page sits inside ProtectedRoute, so only logged-in users ever see it
export default function Wishlist() {
  const { designs, loading, error } = useWishlist()

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-maroon">My wishlist</h1>

      {loading && <p className="text-stone-600">Loading your wishlist...</p>}

      {!loading && error && (
        <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <p aria-live="polite" className="mb-3 text-sm text-stone-600">
            {designs.length} saved {designs.length === 1 ? 'design' : 'designs'}
          </p>

          {designs.length === 0 ? (
            <div className="rounded-lg border border-dashed border-stone-300 p-8 text-center">
              <p className="text-stone-600">You have not saved any designs yet.</p>
              <Link to="/catalog" className="mt-3 inline-block text-maroon underline">
                Browse designs
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {designs.map((design) => (
                <DesignCard key={design._id} design={design} />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
