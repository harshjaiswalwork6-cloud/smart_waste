import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Package, ArrowRight, Filter, Search } from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getMyPickups } from '../../api/pickupApi'
import { formatCurrency, formatWeight, formatDate } from '../../utils/formatters'

export default function HistoryPage() {
  const [pickups, setPickups] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    getMyPickups()
      .then((res) => {
        setPickups(res.data?.data?.pickups || [])
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }, [])

  const filtered = pickups.filter((p) => {
    if (statusFilter === 'all') return true
    return p.status === statusFilter
  })

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <header className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold tracking-widest text-emerald-300 uppercase">Records</span>
          <h1 className="text-3xl font-extrabold mt-1">Scrap Collection History</h1>
          <p className="text-emerald-100 text-sm mt-1">Complete log of all past doorstep scrap pickups and payouts.</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        {/* Filter Bar */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            {['all', 'completed', 'assigned', 'on_the_way', 'scrap_collected'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                  statusFilter === s ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-gray-600 hover:bg-slate-200'
                }`}
              >
                {s.replace(/_/g, ' ')}
              </button>
            ))}
          </div>

          <span className="text-xs text-gray-500 font-medium">
            Showing {filtered.length} records
          </span>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200">
            <Package className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm font-semibold">No collection history found.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase">
                    <th className="py-3.5 px-6">Pickup ID</th>
                    <th className="py-3.5 px-6">Date</th>
                    <th className="py-3.5 px-6">Address</th>
                    <th className="py-3.5 px-6">Verified Weight</th>
                    <th className="py-3.5 px-6">Payout</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="py-4 px-6 font-mono text-xs font-bold text-gray-800">
                        #{p._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="py-4 px-6 text-xs text-gray-600">
                        {formatDate(p.scheduledDate)}
                      </td>
                      <td className="py-4 px-6 text-xs text-gray-600 max-w-xs truncate">
                        {p.address?.street}, {p.address?.city}
                      </td>
                      <td className="py-4 px-6 text-xs font-semibold text-gray-900">
                        {p.actualWeight ? formatWeight(p.actualWeight) : `Est. ${formatWeight(p.listing?.totalEstimatedWeight || 0)}`}
                      </td>
                      <td className="py-4 px-6 text-xs font-bold text-emerald-700">
                        {p.actualValue ? formatCurrency(p.actualValue) : `Est. ${formatCurrency(p.listing?.totalEstimatedValue || 0)}`}
                      </td>
                      <td className="py-4 px-6">
                        <Badge status={p.status} />
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link
                          to="/track-pickup"
                          className="text-xs font-bold text-emerald-600 hover:text-emerald-800"
                        >
                          View Tracker
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
