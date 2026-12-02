// An inline "Are you sure?" box, used before cancelling a booking or deleting something
export default function ConfirmBox({ message, confirmLabel, busy = false, onConfirm, onCancel }) {
  return (
    <div role="group" aria-label="Confirm action" className="rounded bg-stone-100 p-3">
      <p className="mb-2 text-sm">{message}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="rounded bg-maroon px-4 py-2 text-sm font-medium text-white hover:bg-red-950 disabled:opacity-60"
        >
          {busy ? 'Working...' : confirmLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="rounded border border-stone-300 px-4 py-2 text-sm hover:bg-stone-200"
        >
          Keep it
        </button>
      </div>
    </div>
  )
}
