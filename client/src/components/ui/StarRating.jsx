// Shows a rating as filled and empty stars. Screen readers hear "4 out of 5 stars".
export default function StarRating({ value, size = 'text-lg' }) {
  const filled = Math.round(value)

  return (
    <span
      role="img"
      aria-label={`${value} out of 5 stars`}
      className={`${size} leading-none text-amber-500`}
    >
      {'★'.repeat(filled)}
      <span className="text-stone-300">{'★'.repeat(5 - filled)}</span>
    </span>
  )
}
