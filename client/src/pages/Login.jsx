import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import FormField from '../components/ui/FormField.jsx'
import logoArabic from '../assets/logo-arabic.png'
import mandala from '../assets/mandala-terracotta.png'
import cornerTop from '../assets/corner-top-right.png'
import cornerBottom from '../assets/corner-bottom-right.png'

// Small decorative flower used in the dividers
function Flourish({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2c1.2 3.2 3.4 4.6 5 5-1.6.4-3.8 1.8-5 5.2C10.8 8.8 8.6 7.4 7 7c1.6-.4 3.8-1.8 5-5z" />
      <path d="M12 14c.8 2.4 2.4 3.6 4 4-1.6.4-3.2 1.6-4 4-.8-2.4-2.4-3.6-4-4 1.6-.4 3.2-1.6 4-4z" />
    </svg>
  )
}

export default function Login() {
  const { user, loading, login } = useAuth()
  const location = useLocation()
  const from = location.state?.from || '/' // where the visitor was trying to go

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Already logged in (or just logged in): leave this page
  if (!loading && user) {
    return <Navigate to={from} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault() // do not reload the page
    setError('')
    setSubmitting(true)
    try {
      await login(email.trim(), password) // on success the redirect above takes over
    } catch (err) {
      setError(err.message) // the API's own message
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="grid min-h-screen lg:grid-cols-2">
      {/* Left: brand panel */}
      <div className="flex flex-col items-center justify-center bg-maroon-deep px-6 py-8 text-cream lg:py-12">
        <Link to="/" className="flex flex-col items-center text-center">
          <img
            src={logoArabic}
            alt=""
            aria-hidden="true"
            className="h-24 w-auto sm:h-32 lg:h-44"
          />
          <span className="mt-4 font-display text-4xl font-semibold sm:text-5xl">NaqshHub</span>
          <span className="mt-2 flex items-center gap-3 text-xs uppercase tracking-[0.3em]">
            <span className="h-px w-8 bg-cream/60 sm:w-12" aria-hidden="true" />
            Henna Artistry
            <span className="h-px w-8 bg-cream/60 sm:w-12" aria-hidden="true" />
          </span>
        </Link>
        <Flourish className="mt-3 h-4 w-4 text-cream/80" />

        <img
          src={mandala}
          alt=""
          aria-hidden="true"
          className="mt-8 hidden w-4/5 max-w-md lg:block"
        />
      </div>

      {/* Right: form panel */}
      <div className="relative flex items-center justify-center overflow-hidden bg-cream px-6 py-12">
        <img
          src={cornerTop}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 w-24 sm:w-40 lg:w-64"
        />
        <img
          src={cornerBottom}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 w-24 sm:w-40 lg:w-64"
        />

        <div className="relative z-10 w-full max-w-sm">
          <h1 className="text-center font-display text-4xl font-semibold text-maroon-text sm:text-5xl">
            Welcome Back
          </h1>
          <div className="mt-3 flex items-center justify-center gap-3 text-maroon-text">
            <span className="h-px w-16 bg-maroon-text/30" aria-hidden="true" />
            <Flourish />
            <span className="h-px w-16 bg-maroon-text/30" aria-hidden="true" />
          </div>
          <p className="mt-4 text-center text-sm text-stone-600">
            Sign in to continue your henna journey.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            {error && (
              <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">
                {error}
              </p>
            )}

            <FormField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              required
              variant="underline"
              icon="mail"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <FormField
              id="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              required
              variant="underline"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <p className="text-right text-sm">
              <Link to="/forgot-password" className="text-maroon underline">
                Forgot your password?
              </Link>
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded bg-maroon-deep py-3 font-display text-lg font-semibold uppercase tracking-[0.25em] text-cream transition-colors hover:bg-maroon disabled:opacity-60"
            >
              {submitting ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-4 text-sm font-medium text-maroon-text">
            <span className="h-px flex-1 bg-maroon-text/20" aria-hidden="true" />
            OR
            <span className="h-px flex-1 bg-maroon-text/20" aria-hidden="true" />
          </div>

          <p className="mt-5 text-center text-sm text-stone-600">
            Don&rsquo;t have an account?{' '}
            <Link
              to="/register"
              state={location.state}
              className="font-medium text-maroon-text underline"
            >
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}