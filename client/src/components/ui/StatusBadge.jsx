import { capitalize } from '../../lib/format.js'

const styles = {
  pending: 'bg-sand text-maroon-text',
  confirmed: 'bg-maroon-deep text-cream',
  cancelled: 'bg-stone-200 text-stone-600',
  completed: 'bg-terracotta/15 text-maroon-text',
}

// A small coloured label such as "Pending". The word is always shown, so colour is never the only clue.
export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block rounded-full px-4 py-1 text-xs font-medium ${
        styles[status] ?? 'bg-stone-200 text-stone-700'
      }`}
    >
      {capitalize(status)}
    </span>
  )
}