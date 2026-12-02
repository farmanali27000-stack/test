import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import Icon from '../ui/Icon.jsx'
import logoCream from '../../assets/logo-arabic.png'
import patternSidebar from '../../assets/pattern-sidebar.webp'

const items = [
  { to: '/dashboard', label: 'My Appointments', icon: 'calendar' },
  { to: '/catalog', label: 'Designs', icon: 'image' },
  { to: '/try-on', label: 'Try-On', icon: 'sparkle' },
  { to: '/wishlist', label: 'Wishlist', icon: 'heart' },
]

const itemClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg border px-4 py-2.5 font-display text-lg font-semibold transition-colors ${
    isActive
      ? 'border-cream/25 bg-cream/15 text-cream'
      : 'border-transparent text-cream/90 hover:bg-cream/10 hover:text-cream'
  }`

// The sidebar + page frame used by the dashboard. The page content goes in as children.
export default function DashboardShell({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[18rem_1fr]">
      <aside className="relative flex flex-col overflow-x-hidden bg-maroon-deep text-cream lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <img
          src={patternSidebar}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-20 left-0 hidden w-full max-w-none opacity-60 lg:block"
        />

        <Link to="/" className="relative z-10 flex flex-col items-center px-6 pt-5 text-center">
          <img src={logoCream} alt="" aria-hidden="true" className="h-14 w-auto" />
          <span className="mt-1 font-display text-3xl font-semibold">NaqshHub</span>
          <span className="mt-1 flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.25em]">
            <span className="h-px w-5 bg-cream/60" aria-hidden="true" />
            Henna Artistry
            <span className="h-px w-5 bg-cream/60" aria-hidden="true" />
          </span>
        </Link>

        <nav
          aria-label="Dashboard"
          className="relative z-10 mt-4 flex flex-wrap gap-1.5 px-4 lg:flex-col lg:flex-nowrap lg:px-5"
        >
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} end className={itemClass}>
              <Icon name={item.icon} className="h-6 w-6" />
              {item.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={itemClass}>
              <Icon name="shield" className="h-6 w-6" />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="relative z-10 mt-6 border-t border-cream/15 bg-maroon-deep/80 lg:mt-auto">
          <div className="flex items-center gap-3 px-5 py-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream font-display text-xl font-semibold text-maroon-deep"
              aria-hidden="true"
            >
              {user?.name?.[0]?.toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-lg font-semibold">
                {user?.name}
              </span>
              {user?.email && (
                <span className="block truncate text-xs text-cream/80">{user.email}</span>
              )}
            </span>
          </div>
          <div className="border-t border-cream/15 px-5 py-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 text-sm text-cream/90 hover:text-white"
            >
              <Icon name="logout" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      <div className="px-4 py-8 sm:px-8 lg:px-10">{children}</div>
    </div>
  )
}