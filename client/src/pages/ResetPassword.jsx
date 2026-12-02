import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../lib/api.js'
import { useAuth } from '../hooks/useAuth.js'
import FormField from '../components/ui/FormField.jsx'

// The token in the email link is 64 characters, 0-9 and a-f (the server checks it again)
const TOKEN_FORMAT = /^[a-f0-9]{64}$/

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const { logout } = useAuth()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [doneMessage, setDoneMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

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
      const data = await api('/auth/reset-password', {
        method: 'POST',
        body: { token, password },
      })
      // The server ended every earlier login, so clear the old session from the screen too
      await logout()
      setDoneMessage(data.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // No token, or one that cannot be a real token: no form, no request
  if (!TOKEN_FORMAT.test(token)) {
    return (
      <section className="mx-auto max-w-md">
        <h1 className="mb-4 text-2xl font-bold text-maroon">Reset your password</h1>
        <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
          This reset link is invalid or has expired.
        </p>
        <Link to="/forgot-password" className="mt-4 inline-block text-maroon underline">
          Request a new link
        </Link>
      </section>
    )
  }

  if (doneMessage) {
    return (
      <section className="mx-auto max-w-md">
        <h1 className="mb-4 text-2xl font-bold text-maroon">Password changed</h1>
        <p role="status" className="rounded bg-green-50 p-3 text-green-800">
          {doneMessage}
        </p>
        <Link
          to="/login"
          className="mt-4 inline-block rounded bg-maroon px-6 py-2 font-medium text-white hover:bg-red-950"
        >
          Log in
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-md">
      <h1 className="mb-2 text-2xl font-bold text-maroon">Choose a new password</h1>
      <p className="mb-6 text-stone-600">Use at least 8 characters.</p>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-stone-200 bg-white p-6"
      >
        {error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <FormField
          id="password"
          label="New password (at least 8 characters)"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <FormField
          id="confirm"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-maroon py-2 font-medium text-white hover:bg-red-950 disabled:opacity-60"
        >
          {submitting ? 'Saving...' : 'Change password'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-stone-600">
        Link not working?{' '}
        <Link to="/forgot-password" className="text-maroon underline">
          Request a new one
        </Link>
      </p>
    </section>
  )
}