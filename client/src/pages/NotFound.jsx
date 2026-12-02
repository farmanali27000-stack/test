import { Link } from 'react-router'

export default function NotFound() {
  return (
    <section className="py-10 text-center">
      <h1 className="text-2xl font-bold text-maroon">Page not found</h1>
      <p className="mt-2 text-stone-600">The page you are looking for does not exist.</p>
      <Link to="/" className="mt-4 inline-block text-maroon underline">
        Go home
      </Link>
    </section>
  )
}
