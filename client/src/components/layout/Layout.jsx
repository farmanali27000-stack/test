import { Outlet, useLocation } from 'react-router'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'

// Pages that are full-screen in the design: no navbar, no footer, no width limit.
const fullScreenPaths = ['/login', '/register', '/dashboard']

export default function Layout() {
  const { pathname } = useLocation()
  const cleanPath = pathname.replace(/\/$/, '')
  const fullScreen = fullScreenPaths.includes(cleanPath)
  // Home keeps the navbar and footer, but its sections go edge to edge
  const edgeToEdge = pathname === '/'

  if (fullScreen) {
    return (
      <main className="min-h-screen bg-cream font-[family-name:var(--font-body)] text-stone-800">
        <Outlet />
      </main>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream font-[family-name:var(--font-body)] text-stone-800">
      <Navbar />
      <main
        className={
          edgeToEdge ? 'w-full flex-1' : 'mx-auto w-full max-w-6xl flex-1 px-4 py-8'
        }
      >
        {/* The current page appears here */}
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}