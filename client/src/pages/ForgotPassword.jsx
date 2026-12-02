import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../lib/api.js'
import FormField from '../components/ui/FormField.jsx'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sentMessage, setSentMessage] = useState('')   // set once the server has accepted the request
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()   // do not reload the page
    setError('')
    setSubmitting(true)
    try {
      const data = await api('/auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
      })
      // The server always answers the same way, so this page cannot reveal which emails exist
      setSentMessage(data.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-md">
      <h1 className="mb-2 text-2xl font-bold text-maroon">Forgot your password?</h1>
      <p className="mb-6 text-stone-600">
        Enter the email you registered with. If it matches an account, we will send you a link to
        choose a new password.
      </p>

      {sentMessage ? (
        <div className="space-y-4 rounded-lg border border-stone-200 bg-white p-6">
          <p role="status" className="rounded bg-green-50 p-3 text-green-800">
            {sentMessage}
          </p>
          <p className="text-sm text-stone-600">
            Check your inbox and your spam folder. The link works for 60 minutes.
          </p>
          <button
            type="button"
            onClick={() => {
              setSentMessage('')
              setEmail('')
            }}
            className="text-sm text-maroon underline"
          >
            Use a different email
          </button>
        </div>
      ) : (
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
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded bg-maroon py-2 font-medium text-white hover:bg-red-950 disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
      )}

      <p className="mt-4 text-center text-sm text-stone-600">
        <Link to="/login" className="text-maroon underline">
          Back to log in
        </Link>
      </p>
    </section>
  )
}