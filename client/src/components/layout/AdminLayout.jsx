import { Suspense } from 'react'
import { NavLink, Outlet } from 'react-router'

const tabs = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/bookings', label: 'Bookings' },
  { to: '/admin/designs', label: 'Designs' },
  { to: '/admin/reviews', label: 'Reviews' },
]

const tabClass = ({ isActive }) =>
  `whitespace-nowrap rounded px-4 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-maroon text-white' : 'text-stone-700 hover:bg-stone-200'
  }`

// The frame around every admin page: a heading, the four tabs, and the current tab's page
export default function AdminLayout() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-maroon">Admin panel</h1>

      <nav
        aria-label="Admin sections"
        className="mt-4 flex gap-2 overflow-x-auto border-b border-stone-200 pb-3"
      >
        {tabs.map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.end} className={tabClass}>
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6">
        {/* The admin pages are loaded on demand: the tabs stay visible while one loads */}
        <Suspense fallback={<p className="text-stone-600">Loading...</p>}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  )
}
