import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import FormField from '../components/ui/FormField.jsx'
import patternRegister from '../assets/pattern-register.webp'
import patternPaisley from '../assets/pattern-paisley-faint.webp'

// Small decorative flower used in the dividers
function Flourish({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2c1.2 3.2 3.4 4.6 5 5-1.6.4-3.8 1.8-5 5.2C10.8 8.8 8.6 7.4 7 7c1.6-.4 3.8-1.8 5-5z" />
      <path d="M12 14c.8 2.4 2.4 3.6 4 4-1.6.4-3.2 1.6-4 4-.8-2.4-2.4-3.6-4-4 1.6-.4 3.2-1.6 4-4z" />
    </svg>
  )
}

// Round "N" emblem (decorative)
function Emblem() {
  return (
    <svg className="h-16 w-16" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.1">
        <circle cx="24" cy="24" r="22" />
        <circle cx="24" cy="24" r="16" />
        <path d="M24 2v6M24 40v6M2 24h6M40 24h6M8.5 8.5l4.2 4.2M35.3 35.3l4.2 4.2M39.5 8.5l-4.2 4.2M12.7 35.3l-4.2 4.2" />
      </g>
      <text
        x="24"
        y="30.5"
        textAnchor="middle"
        fontSize="19"
        fontWeight="600"
        fill="currentColor"
        fontFamily="Cormorant Garamond, Georgia, serif"
      >
        N
      </text>
    </svg>
  )
}

export default function Register() {
  const { user, loading, register } = useAuth()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) {
    return <Navigate to={from} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    // Checked here only, because the server never sees the confirmation field
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }

    setSubmitting(true)
    try {
      await register(name.trim(), email.trim(), password)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="grid min-h-screen lg:grid-cols-2">
      {/* Left: brand panel with the henna pattern */}
      <div className="relative flex flex-col items-center justify-center overflow-hidden bg-maroon-deep px-6 py-8 text-cream lg:py-12">
        <img
          src={patternRegister}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 hidden h-full w-auto max-w-none lg:block"
        />

        <Link to="/" className="relative z-10 flex flex-col items-center text-center lg:pl-[24%]">
          <Emblem />
          <span className="mt-4 font-display text-4xl font-semibold sm:text-5xl">NaqshHub</span>
          <span className="mt-2 flex items-center gap-3 text-xs uppercase tracking-[0.3em]">
            <span className="h-px w-8 bg-cream/60 sm:w-12" aria-hidden="true" />
            Henna Artistry
            <span className="h-px w-8 bg-cream/60 sm:w-12" aria-hidden="true" />
          </span>
          <Flourish className="mt-3 h-4 w-4 text-cream/80" />
        </Link>

        <p className="relative z-10 mt-8 hidden text-center font-display text-2xl leading-snug lg:absolute lg:bottom-12 lg:left-[24%] lg:right-0 lg:block">
          Wear your story.
          <br />
          Book your moment.
          <Flourish className="mx-auto mt-3 h-4 w-4 text-cream/80" />
        </p>
      </div>

      {/* Right: form panel */}
      <div className="relative flex items-center justify-center overflow-hidden bg-cream px-6 py-20">
        <img
          src={patternPaisley}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 hidden h-full w-auto max-w-none lg:block"
        />

        <p className="absolute right-6 top-6 z-10 text-sm text-stone-600">
          Already have an account?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-medium text-maroon-text underline"
          >
            Log in
          </Link>
        </p>

        <div className="relative z-10 w-full max-w-md">
          <h1 className="text-center font-display text-4xl font-semibold text-maroon-text sm:text-5xl">
            Create Your Account
          </h1>
          <div className="mt-3 flex items-center justify-center gap-3 text-maroon-text">
            <span className="h-px w-16 bg-maroon-text/30" aria-hidden="true" />
            <Flourish />
            <span className="h-px w-16 bg-maroon-text/30" aria-hidden="true" />
          </div>
          <p className="mt-4 text-center text-sm text-stone-600">
            Join NaqshHub and start your henna journey.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {error && (
              <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">
                {error}
              </p>
            )}

            <FormField
              id="name"
              label="Full name"
              type="text"
              autoComplete="name"
              required
              maxLength={50}
              variant="box"
              icon="user"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <FormField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              required
              variant="box"
              icon="mail"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <FormField
              id="password"
              label="Password (at least 8 characters)"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              variant="box"
              icon="lock"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <FormField
              id="confirm"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              required
              variant="box"
              icon="lock"
              placeholder="Confirm your password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-3 rounded bg-maroon-deep py-3 font-display text-lg font-semibold uppercase tracking-[0.25em] text-cream transition-colors hover:bg-maroon disabled:opacity-60"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
              <Flourish className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}