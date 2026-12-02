import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { formatPrice } from '../../lib/format.js'
import ConfirmBox from '../../components/ui/ConfirmBox.jsx'
import DesignForm from '../../components/admin/DesignForm.jsx'

// One design in the list, with its buttons
function DesignRow({ design, onEdit, onToggle, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const isActive = design.status === 'active'

  async function run(action) {
    setError('')
    setBusy(true)
    try {
      await action()
    } catch (err) {
      setError(err.message)
      setConfirming(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="overflow-hidden rounded-lg border border-stone-200 bg-white sm:flex">
      <img
        src={design.imageUrl}
        alt=""
        loading="lazy"
        className="h-40 w-full object-cover sm:h-auto sm:w-36"
      />

      <div className="flex-1 space-y-2 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-lg font-semibold">{design.title}</h3>
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
              isActive ? 'bg-green-100 text-green-800' : 'bg-stone-200 text-stone-600'
            }`}
          >
            {isActive ? 'Active' : 'Draft (hidden)'}
          </span>
        </div>

        <p className="text-sm text-stone-600">
          {design.category?.name ?? 'No category'} &middot; From {formatPrice(design.basePrice)}
        </p>

        {!confirming && (
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => onEdit(design._id)}
              className="rounded bg-maroon px-4 py-2 text-sm font-medium text-white hover:bg-red-950 disabled:opacity-60"
            >
              Edit
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => run(() => onToggle(design))}
              className="rounded border border-maroon px-4 py-2 text-sm font-medium text-maroon hover:bg-stone-100 disabled:opacity-60"
            >
              {busy ? 'Working...' : isActive ? 'Hide' : 'Publish'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirming(true)}
              className="rounded border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-100 disabled:opacity-60"
            >
              Delete
            </button>
          </div>
        )}

        {confirming && (
          <ConfirmBox
            message="Delete this design and its picture for good? A design that has bookings cannot be deleted: hide it instead."
            confirmLabel="Yes, delete"
            busy={busy}
            onConfirm={() => run(() => onDelete(design._id))}
            onCancel={() => setConfirming(false)}
          />
        )}

        {error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
      </div>
    </li>
  )
}

export default function AdminDesigns() {
  const [result, setResult] = useState(null) // { designs, error }
  const [categories, setCategories] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [mode, setMode] = useState(null) // null, 'new', or the id of the design being edited
  const [notice, setNotice] = useState('')

  // All designs, drafts included (this is the admin-only list)
  useEffect(() => {
    let cancelled = false

    api('/designs/admin/all')
      .then((data) => {
        if (!cancelled) setResult({ designs: data.designs, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setResult({ designs: [], error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  // The categories for the form's dropdown
  useEffect(() => {
    let cancelled = false

    api('/categories')
      .then((data) => {
        if (!cancelled) setCategories(data.categories)
      })
      .catch(() => {
        // The dropdown stays empty, and the form will say a category is needed
      })

    return () => {
      cancelled = true
    }
  }, [])

  function done(message) {
    setNotice(message)
    setMode(null)
    setReloadKey((value) => value + 1)
  }

  // These throw if the server refuses: the form or the row shows the message
  async function createDesign(formData) {
    const data = await api('/designs', { method: 'POST', body: formData })
    done(data.message)
  }

  async function updateDesign(id, formData) {
    const data = await api(`/designs/${id}`, { method: 'PUT', body: formData })
    done(data.message)
  }

  async function toggleStatus(design) {
    const formData = new FormData()
    formData.append('status', design.status === 'active' ? 'draft' : 'active')
    const data = await api(`/designs/${design._id}`, { method: 'PUT', body: formData })
    done(data.message)
  }

  async function deleteDesign(id) {
    const data = await api(`/designs/${id}`, { method: 'DELETE' })
    done(data.message)
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-stone-600">
          {result && !result.error
            ? `${result.designs.length} ${result.designs.length === 1 ? 'design' : 'designs'}`
            : ''}
        </p>
        {mode !== 'new' && (
          <button
            type="button"
            onClick={() => {
              setMode('new')
              setNotice('')
            }}
            className="rounded-lg bg-maroon px-5 py-2 font-medium text-white hover:bg-red-950"
          >
            Add design
          </button>
        )}
      </div>

      {notice && (
        <p role="status" className="mt-4 rounded bg-green-50 p-3 text-green-800">
          {notice}
        </p>
      )}

      {mode === 'new' && (
        <div className="mt-4">
          <DesignForm
            design={null}
            categories={categories}
            onSubmit={createDesign}
            onClose={() => setMode(null)}
          />
        </div>
      )}

      <div className="mt-6">
        {!result && <p className="text-stone-600">Loading designs...</p>}

        {result?.error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
            {result.error}
          </p>
        )}

        {result && !result.error && result.designs.length === 0 && (
          <p className="rounded-lg border border-dashed border-stone-300 p-8 text-center text-stone-600">
            There are no designs yet. Add the first one.
          </p>
        )}

        {result && !result.error && result.designs.length > 0 && (
          <ul className="space-y-4">
            {result.designs.map((design) =>
              mode === design._id ? (
                // The design being edited shows its form in place of its row
                <li key={design._id}>
                  <DesignForm
                    design={design}
                    categories={categories}
                    onSubmit={(formData) => updateDesign(design._id, formData)}
                    onClose={() => setMode(null)}
                  />
                </li>
              ) : (
                <DesignRow
                  key={design._id}
                  design={design}
                  onEdit={(id) => {
                    setMode(id)
                    setNotice('')
                  }}
                  onToggle={toggleStatus}
                  onDelete={deleteDesign}
                />
              )
            )}
          </ul>
        )}
      </div>
    </div>
  )
}
