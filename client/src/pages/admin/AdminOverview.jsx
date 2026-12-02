import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../lib/api.js'
import { bahrainToday } from '../../lib/dates.js'
import { formatPrice } from '../../lib/format.js'
import BarChart from '../../components/admin/BarChart.jsx'

const money = (value) => (Number.isInteger(value) ? String(value) : value.toFixed(1))

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4">
      <dt className="text-sm text-stone-600">{label}</dt>
      <dd className="mt-1 text-2xl font-bold text-maroon">{value}</dd>
    </div>
  )
}

// How many things are waiting for the artist
function NeedsAttention() {
  const [result, setResult] = useState(null) // { bookings, reviews, error }

  useEffect(() => {
    let cancelled = false

    Promise.all([api('/bookings?status=pending'), api('/reviews?approved=false')])
      .then(([bookingData, reviewData]) => {
        if (!cancelled) {
          setResult({ bookings: bookingData.count, reviews: reviewData.count, error: '' })
        }
      })
      .catch((err) => {
        if (!cancelled) setResult({ bookings: 0, reviews: 0, error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [])

  if (!result) return <p className="text-stone-600">Checking what needs attention...</p>

  if (result.error) {
    return (
      <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
        {result.error}
      </p>
    )
  }

  const cardClass =
    'block rounded-lg border border-stone-200 bg-white p-4 hover:shadow-md focus-visible:outline-2 focus-visible:outline-maroon'

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Link to="/admin/bookings?status=pending" className={cardClass}>
        <p className="text-3xl font-bold text-maroon">{result.bookings}</p>
        <p className="text-stone-700">
          {result.bookings === 1 ? 'booking is' : 'bookings are'} waiting for confirmation
        </p>
      </Link>
      <Link to="/admin/reviews" className={cardClass}>
        <p className="text-3xl font-bold text-maroon">{result.reviews}</p>
        <p className="text-stone-700">
          {result.reviews === 1 ? 'review is' : 'reviews are'} waiting for approval
        </p>
      </Link>
    </div>
  )
}

export default function AdminOverview() {
  const thisYear = Number(bahrainToday().slice(0, 4))
  const [year, setYear] = useState(thisYear)
  const [result, setResult] = useState(null) // { year, data, error }

  const loading = !result || result.year !== year

  useEffect(() => {
    let cancelled = false

    api(`/admin/stats?year=${year}`)
      .then((data) => {
        if (!cancelled) setResult({ year, data, error: '' })
      })
      .catch((err) => {
        if (!cancelled) setResult({ year, data: null, error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [year])

  return (
    <div className="space-y-8">
      <section aria-labelledby="attention-heading">
        <h2 id="attention-heading" className="mb-3 text-xl font-semibold">
          Needs attention
        </h2>
        <NeedsAttention />
      </section>

      <section aria-labelledby="stats-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="stats-heading" className="text-xl font-semibold">
            Business overview
          </h2>
          <div className="flex items-center gap-2">
            <label htmlFor="stats-year" className="text-sm text-stone-700">
              Year
            </label>
            <select
              id="stats-year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="rounded border border-stone-300 bg-white px-3 py-2"
            >
              {[thisYear - 1, thisYear, thisYear + 1].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && <p className="text-stone-600">Loading figures...</p>}

        {!loading && result.error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
            {result.error}
          </p>
        )}

        {!loading && !result.error && (
          <div className="space-y-6">
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <StatCard label="Bookings" value={result.data.totals.bookings} />
              <StatCard label="Completed" value={result.data.totals.completed} />
              <StatCard label="Cancelled" value={result.data.totals.cancelled} />
              <StatCard
                label="Revenue (completed)"
                value={formatPrice(result.data.totals.revenue)}
              />
              <StatCard
                label="Expected revenue"
                value={formatPrice(result.data.totals.expectedRevenue)}
              />
            </dl>

            <div className="grid gap-6 lg:grid-cols-2">
              <BarChart
                title={`Revenue per month, ${year} (BHD)`}
                data={result.data.months.map((m) => ({ label: m.label, value: m.revenue }))}
                formatValue={money}
              />
              <BarChart
                title={`Bookings per month, ${year}`}
                data={result.data.months.map((m) => ({ label: m.label, value: m.bookings }))}
                barClass="bg-stone-600"
              />
            </div>

            <div>
              <h3 className="mb-2 font-semibold">Monthly figures</h3>
              <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
                <table className="w-full min-w-[34rem] text-left text-sm">
                  <thead className="bg-stone-100 text-stone-600">
                    <tr>
                      <th scope="col" className="px-3 py-2">
                        Month
                      </th>
                      <th scope="col" className="px-3 py-2">
                        Bookings
                      </th>
                      <th scope="col" className="px-3 py-2">
                        Completed
                      </th>
                      <th scope="col" className="px-3 py-2">
                        Cancelled
                      </th>
                      <th scope="col" className="px-3 py-2">
                        Revenue
                      </th>
                      <th scope="col" className="px-3 py-2">
                        Expected
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.data.months.map((m) => (
                      <tr key={m.month} className="border-t border-stone-200">
                        <th scope="row" className="px-3 py-2 font-medium">
                          {m.label}
                        </th>
                        <td className="px-3 py-2">{m.bookings}</td>
                        <td className="px-3 py-2">{m.completed}</td>
                        <td className="px-3 py-2">{m.cancelled}</td>
                        <td className="px-3 py-2">{formatPrice(m.revenue)}</td>
                        <td className="px-3 py-2">{formatPrice(m.expectedRevenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t-2 border-stone-300 bg-stone-50 font-semibold">
                    <tr>
                      <th scope="row" className="px-3 py-2">
                        Total
                      </th>
                      <td className="px-3 py-2">{result.data.totals.bookings}</td>
                      <td className="px-3 py-2">{result.data.totals.completed}</td>
                      <td className="px-3 py-2">{result.data.totals.cancelled}</td>
                      <td className="px-3 py-2">{formatPrice(result.data.totals.revenue)}</td>
                      <td className="px-3 py-2">
                        {formatPrice(result.data.totals.expectedRevenue)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="mt-2 text-xs text-stone-600">
                Revenue counts completed appointments at their estimated price. Expected revenue is
                pending and confirmed appointments. Months follow the appointment date.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
