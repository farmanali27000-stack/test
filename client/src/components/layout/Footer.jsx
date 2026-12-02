import { Link } from 'react-router'

const quickLinks = [
  { to: '/', label: 'Home' },
  { to: '/catalog', label: 'Designs' },
  { to: '/try-on', label: 'Try-On' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/dashboard', label: 'Dashboard' },
]

// Plain text, as in the design (not links)
const services = ['Bridal Henna', 'Events & Parties', 'Private Appointments', 'Consultations']

// TODO: replace '#' with your real social media addresses
const social = [
  { label: 'Instagram', href: '#' },
  { label: 'Facebook', href: '#' },
  { label: 'Pinterest', href: '#' },
  { label: 'TikTok', href: '#' },
]

function SocialIcon({ name }) {
  const common = { className: 'h-4 w-4', viewBox: '0 0 24 24', 'aria-hidden': true }
  if (name === 'Instagram') {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
      </svg>
    )
  }
  if (name === 'TikTok') {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.4 2.4 2 3.8 4.5 4" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <text
        x="12"
        y="18"
        textAnchor="middle"
        fontSize="19"
        fontWeight="700"
        fill="currentColor"
        fontFamily="Georgia, serif"
      >
        {name === 'Facebook' ? 'f' : 'P'}
      </text>
    </svg>
  )
}

const headingClass = 'mb-2 font-display text-base font-semibold tracking-wide'
const itemClass = 'text-sm leading-snug text-cream/85'

export default function Footer() {
  return (
    <footer className="bg-maroon-deep text-cream">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-5 sm:grid-cols-2 lg:grid-cols-5">
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="font-display text-2xl font-semibold leading-none">NaqshHub</p>
          <p className="mt-1 text-[0.55rem] uppercase tracking-[0.25em] opacity-80">
            Henna Artistry
          </p>
          <p className="mt-2 max-w-xs text-sm leading-snug text-cream/85">
            Celebrate culture, beauty, and you. Custom henna designs for every moment that
            matters.
          </p>
        </div>

        <nav aria-label="Quick links">
          <h2 className={headingClass}>QUICK LINKS</h2>
          <ul className="space-y-1">
            {quickLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={`${itemClass} hover:text-white hover:underline`}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={headingClass}>SERVICES</h2>
          <ul className="space-y-1">
            {services.map((service) => (
              <li key={service} className={itemClass}>
                {service}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={headingClass}>FOLLOW US</h2>
          <ul className="flex gap-2">
            {social.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  aria-label={item.label}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-cream text-maroon-deep transition-colors hover:bg-white"
                >
                  <SocialIcon name={item.label} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={headingClass}>CONTACT</h2>
          <ul className="space-y-1">
            <li className={itemClass}>+973 1234 5678</li>
            <li className={itemClass}>hello@naqshhub.com</li>
            <li className={itemClass}>Bahrain</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/15 py-2 text-center text-sm text-cream/85">
        © {new Date().getFullYear()} NaqshHub. Mehendi designs and bookings in Bahrain.
      </div>
    </footer>
  )
}