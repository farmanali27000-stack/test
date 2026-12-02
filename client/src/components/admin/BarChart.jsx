// A simple bar chart made of plain HTML and CSS (no chart library).
// data looks like [{ label: 'Jan', value: 120 }, ...]
export default function BarChart({ title, data, formatValue = String, barClass = 'bg-maroon' }) {
  const max = Math.max(0, ...data.map((item) => item.value))
  const description = data.map((item) => `${item.label} ${formatValue(item.value)}`).join(', ')

  return (
    <figure className="rounded-lg border border-stone-200 bg-white p-4">
      <figcaption className="mb-3 font-semibold">{title}</figcaption>

      {/* One spoken summary for screen readers. The exact numbers are in the table below the charts */}
      <div
        role="img"
        aria-label={`${title}. ${description}`}
        className="flex h-48 items-end gap-1 sm:gap-2"
      >
        {data.map((item) => {
          // 88 leaves room above the tallest bar for its number
          const height = max > 0 ? (item.value / max) * 88 : 0
          return (
            <div
              key={item.label}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
            >
              {item.value > 0 && (
                <span className="mb-1 hidden text-[10px] leading-none text-stone-600 sm:block">
                  {formatValue(item.value)}
                </span>
              )}
              <div
                className={`w-full rounded-t ${barClass}`}
                style={{ height: `${height}%`, minHeight: item.value > 0 ? '4px' : '0px' }}
              />
            </div>
          )
        })}
      </div>

      <div className="mt-1 flex gap-1 sm:gap-2" aria-hidden="true">
        {data.map((item) => (
          <span key={item.label} className="min-w-0 flex-1 text-center text-[10px] text-stone-600">
            {item.label}
          </span>
        ))}
      </div>
    </figure>
  )
}
