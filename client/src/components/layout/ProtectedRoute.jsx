import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'

// Wraps pages that need a login. Use adminOnly for pages only the artist may see.
export default function ProtectedRoute({ adminOnly = false }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  // We do not know yet whether someone is logged in: wait, do not redirect
  if (loading) {
    return <p className="py-10 text-center text-stone-600">Loading...</p>
  }

  // Not logged in: go to the login page, and remember where they wanted to go
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  // Logged in but not the artist
  if (adminOnly && user.role !== 'admin') {
    return (
      <section className="py-10 text-center">
        <h1 className="text-2xl font-bold text-maroon">Admin access only</h1>
        <p className="mt-2 text-stone-600">You do not have permission to see this page.</p>
        <Link to="/" className="mt-4 inline-block text-maroon underline">
          Go home
        </Link>
      </section>
    )
  }

  // Allowed: show the page that is nested inside
  return <Outlet />
}
