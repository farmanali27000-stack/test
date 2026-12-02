import { useId } from 'react'

// Five stars the client can choose from. They are real radio buttons, so the keyboard works:
// Tab into the group, then the arrow keys change the rating.
export default function StarInput({ value, onChange }) {
  const groupName = useId()

  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium text-stone-700">Your rating</legend>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <label key={star} className="cursor-pointer">
            <input
              type="radio"
              name={groupName}
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`block rounded px-0.5 text-3xl leading-none peer-focus-visible:outline-2 peer-focus-visible:outline-maroon ${
                star <= value ? 'text-amber-500' : 'text-stone-300'
              }`}
            >
              ★
            </span>
            <span className="sr-only">
              {star} {star === 1 ? 'star' : 'stars'}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
