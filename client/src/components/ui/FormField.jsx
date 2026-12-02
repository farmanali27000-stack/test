import { useState } from 'react'

// Small line icons used by the new design variants (decorative)
function Icon({ name }) {
  const props = {
    className: 'h-5 w-5',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  if (name === 'mail') {
    return (
      <svg {...props}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    )
  }
  if (name === 'user') {
    return (
      <svg {...props}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
      </svg>
    )
  }
  if (name === 'lock') {
    return (
      <svg {...props}>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </svg>
    )
  }
  // eye / eye-off
  return (
    <svg {...props}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {name === 'eye-off' && <path d="M3 3l18 18" />}
    </svg>
  )
}

// A label with an input under it, styled the same way everywhere.
// Any extra props (type, value, onChange, required...) are passed straight to the <input>.
// New optional props for the new design:
//   variant="underline" | "box"  -> new look (leave it out to keep the old look)
//   icon="mail" | "user" | "lock" -> small icon inside the field
// Password fields in the new look get a show/hide eye button (display only).
export default function FormField({ label, id, variant, icon, type, ...inputProps }) {
  const [showPassword, setShowPassword] = useState(false)

  // Old look: exactly as before
  if (!variant) {
    return (
      <div>
        <label htmlFor={id} className="mb-1 block text-sm font-medium text-stone-700">
          {label}
        </label>
        <input
          id={id}
          type={type}
          className="w-full rounded border border-stone-300 bg-white px-3 py-2 focus:border-maroon focus:outline-none focus:ring-1 focus:ring-maroon"
          {...inputProps}
        />
      </div>
    )
  }

  const isPassword = type === 'password'
  const isBox = variant === 'box'

  const inputClass = isBox
    ? `w-full rounded border border-maroon-text/60 bg-white/70 py-3 text-stone-800 placeholder:text-stone-600 focus:border-maroon-deep focus:outline-none focus:ring-2 focus:ring-maroon-deep/30 ${
        icon ? 'pl-10' : 'pl-3'
      } ${isPassword ? 'pr-11' : 'pr-3'}`
    : 'w-full border-0 border-b border-maroon-text bg-transparent py-2 pr-10 text-stone-800 placeholder:text-stone-600 focus:border-b-2 focus:border-maroon-deep focus:bg-maroon-deep/5 focus:outline-none'

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1 block font-display text-base font-semibold text-maroon-text"
      >
        {label}
      </label>
      <div className="relative">
        {isBox && icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-maroon-text">
            <Icon name={icon} />
          </span>
        )}

        <input
          id={id}
          type={isPassword && showPassword ? 'text' : type}
          className={inputClass}
          {...inputProps}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-2 flex items-center px-1 text-maroon-text hover:text-maroon-deep"
          >
            <Icon name={showPassword ? 'eye-off' : 'eye'} />
          </button>
        ) : (
          !isBox &&
          icon && (
            <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-maroon-text">
              <Icon name={icon} />
            </span>
          )
        )}
      </div>
    </div>
  )
}