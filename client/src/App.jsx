import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router'
import Layout from './components/layout/Layout.jsx'
import ProtectedRoute from './components/layout/ProtectedRoute.jsx'
import AdminLayout from './components/layout/AdminLayout.jsx'
import Home from './pages/Home.jsx'
import Catalog from './pages/Catalog.jsx'
import DesignDetail from './pages/DesignDetail.jsx'
import Wishlist from './pages/Wishlist.jsx'
import Booking from './pages/Booking.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Quiz from './pages/Quiz.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import NotFound from './pages/NotFound.jsx'
// These pages are downloaded only when opened: try-on pulls in the large MediaPipe library,
// and the admin pages are only ever seen by the artist
const TryOn = lazy(() => import('./pages/TryOn.jsx'))
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview.jsx'))
const AdminBookings = lazy(() => import('./pages/admin/AdminBookings.jsx'))
const AdminDesigns = lazy(() => import('./pages/admin/AdminDesigns.jsx'))
const AdminReviews = lazy(() => import('./pages/admin/AdminReviews.jsx'))

const loading = <p className="text-stone-600">Loading...</p>

export default function App() {
  return (
    <Routes>
      {/* Every page inside this route gets the navbar and footer */}
      <Route element={<Layout />}>
        {/* Public pages */}
        <Route index element={<Home />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="designs/:id" element={<DesignDetail />} />
        <Route
          path="try-on"
          element={
            <Suspense fallback={loading}>
              <TryOn />
            </Suspense>
          }
        />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />

        {/* Pages that need a login */}
        <Route element={<ProtectedRoute />}>
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="book/:designId" element={<Booking />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="quiz" element={<Quiz />} />
        </Route>

        {/* Pages only the artist (admin) may see */}
        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="designs" element={<AdminDesigns />} />
            <Route path="reviews" element={<AdminReviews />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
