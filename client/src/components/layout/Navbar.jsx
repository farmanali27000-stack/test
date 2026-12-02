import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import logoCream from '../../assets/logo-arabic.png'
import logoMaroon from '../../assets/logo-arabic-maroon.png'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/catalog', label: 'Designs' },
  { to: '/try-on', label: 'Try-On' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/wishlist', label: 'Wishlist' },
]

// Active link = underline, others get a soft fade. `dark` is true on the Home page.
const linkClass =
  (dark) =>
  ({ isActive }) =>
    `w-fit border-b-2 px-1 py-1 font-display text-lg font-semibold transition-colors ${
      isActive
        ? dark
          ? 'border-cream text-cream'
          : 'border-maroon-text text-maroon-text'
        : dark
          ? 'border-transparent text-cream/80 hover:text-cream'
          : 'border-transparent text-maroon-text/80 hover:text-maroon-text'
    }`

// Outlined button (Log in / Log out) and filled button (Sign up)
const outlineBtn = (dark) =>
  `rounded border px-4 py-2 text-center text-sm font-medium transition-colors ${
    dark
      ? 'border-cream/80 text-cream hover:bg-cream/10'
      : 'border-maroon-deep text-maroon-deep hover:bg-maroon-deep/5'
  }`
const solidBtn = (dark) =>
  `rounded px-4 py-2 text-center text-sm font-medium transition-colors ${
    dark ? 'bg-cream text-maroon-deep hover:bg-white' : 'bg-maroon-deep text-cream hover:bg-maroon'
  }`

export default function Navbar() {
  const [open, setOpen] = useState(false) // is the phone menu open?
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const dark = pathname === '/' // dark maroon bar on Home, cream bar elsewhere
  const close = () => setOpen(false)

  async function handleLogout() {
    close()
    await logout()
    navigate('/')
  }

  return (
    <header
      className={`sticky top-0 z-20 ${
        dark ? 'bg-maroon-deep text-cream' : 'border-b border-maroon-text/15 bg-cream text-maroon-text'
      }`}
    >
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3"
        aria-label="Main"
      >
        <Link to="/" onClick={close} className="flex items-center gap-3">
          {/* Arabic logo: cream on the dark bar, maroon on the cream bar */}
          <img
            src={dark ? logoCream : logoMaroon}
            alt=""
            aria-hidden="true"
            className="h-14 w-auto shrink-0"
          />
          <span className="flex flex-col leading-none">
            <span className="font-display text-3xl font-semibold">NaqshHub</span>
            <span className="mt-1 flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.25em]">
              <span className="h-px w-3 bg-current opacity-60" aria-hidden="true" />
              Henna Artistry
              <span className="h-px w-3 bg-current opacity-60" aria-hidden="true" />
            </span>
          </span>
        </Link>

        {/* Menu button: only visible on small screens */}
        <button
          type="button"
          className={`rounded p-2 lg:hidden ${dark ? 'hover:bg-cream/10' : 'hover:bg-maroon-deep/10'}`}
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen(!open)}
        >
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        {/* The links: a dropdown on phones, a row from 1024px up */}
        <div
          id="main-menu"
          className={`${open ? 'flex' : 'hidden'} absolute left-0 top-full w-full flex-col gap-2 border-b p-4 lg:static lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-6 lg:border-0 lg:bg-transparent lg:p-0 ${
            dark ? 'border-cream/20 bg-maroon-deep' : 'border-maroon-text/15 bg-cream'
          }`}
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={close}
              className={linkClass(dark)}
            >
              {link.label}
            </NavLink>
          ))}

          {user && (
            <NavLink to="/dashboard" onClick={close} className={linkClass(dark)}>
              Dashboard
            </NavLink>
          )}

          {user?.role === 'admin' && (
            <NavLink to="/admin" onClick={close} className={linkClass(dark)}>
              Admin
            </NavLink>
          )}

          {/* While we still do not know who is logged in, show neither set of buttons */}
          {!loading &&
            (user ? (
              <>
                <span className="max-w-[10rem] truncate px-1 py-2 text-sm opacity-80">
                  Hi, {user.name}
                </span>
                <button type="button" onClick={handleLogout} className={outlineBtn(dark)}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  onClick={close}
                  className={`${outlineBtn(dark)} flex items-center justify-center gap-2`}
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path strokeLinecap="round" d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
                  </svg>
                  Log in
                </NavLink>
                <Link to="/register" onClick={close} className={solidBtn(dark)}>
                  Sign up
                </Link>
              </>
            ))}
        </div>
      </nav>
    </header>
  )
}