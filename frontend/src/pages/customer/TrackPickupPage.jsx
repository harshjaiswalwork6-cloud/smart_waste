import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Truck, Calendar, User, Phone, MapPin, Package, DollarSign, 
  ChevronDown, ChevronUp, AlertCircle, RefreshCw 
} from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import PickupStatusTracker from '../../components/pickup/PickupStatusTracker'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Badge from '../../components/common/Badge'
import { getMyPickups } from '../../api/pickupApi'
import { formatCurrency, formatWeight, formatDate } from '../../utils/formatters'

export default function TrackPickupPage() {
  const [pickups, setPickups] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)

  const fetchPickups = () => {
    setLoading(true)
    getMyPickups()
      .then((res) => {
        const list = res.data?.data?.pickups || []
        setPickups(list)
        if (list.length > 0 && !expandedId) {
          setExpandedId(list[0]._id)
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchPickups()
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <header className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-emerald-300 uppercase">Live Tracking</span>
            <h1 className="text-3xl font-extrabold mt-1">Track Scrap Collections</h1>
            <p className="text-emerald-100 text-sm mt-1">
              Real-time updates on agent arrival, doorstep digital weighing, and instant payouts.
            </p>
          </div>
          <button
            onClick={fetchPickups}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-4 py-2 rounded-xl border border-white/20 transition self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Status
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : pickups.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <Truck className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="text-lg font-bold text-gray-800">No active scrap collections</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              You haven't scheduled any doorstep collections yet. Turn your household scrap into cash now!
            </p>
            <div className="pt-2">
              <Link
                to="/sell-scrap"
                className="inline-flex items-center gap-2 bg-emerald-600 text-white text-sm font-bold px-6 py-2.5 rounded-xl hover:bg-emerald-700 transition"
              >
                Schedule Doorstep Collection
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {pickups.map((p) => {
              const isExpanded = expandedId === p._id
              return (
                <div
                  key={p._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-200"
                >
                  {/* Pickup Card Header */}
                  <div
                    onClick={() => setExpandedId(isExpanded ? null : p._id)}
                    className="p-6 cursor-pointer hover:bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
                        <Truck className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-gray-900">
                            #{p._id.slice(-8).toUpperCase()}
                          </span>
                          <Badge status={p.status} />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Scheduled: {formatDate(p.scheduledDate)} • Slot: {p.timeSlot?.toUpperCase()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-xs text-gray-400">Total Est. Weight</p>
                        <p className="text-sm font-bold text-gray-800">
                          {formatWeight(p.listing?.totalEstimatedWeight || 0)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400">Payout Status</p>
                        <p className="text-sm font-bold text-emerald-700">
                          {p.actualValue ? formatCurrency(p.actualValue) : `Est. ${formatCurrency(p.listing?.totalEstimatedValue || 0)}`}
                        </p>
                      </div>
                      <button className="text-gray-400 hover:text-gray-600">
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Body with Tracking Timeline */}
                  {isExpanded && (
                    <div className="p-6 space-y-8 bg-slate-50/50">
                      <div>
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                          Collection Progress
                        </h4>
                        <PickupStatusTracker currentStatus={p.status} />
                      </div>

                      <div className="grid md:grid-cols-3 gap-6 pt-4 border-t border-gray-100">
                        {/* Agent Information */}
                        <div className="p-4 bg-white rounded-xl border border-gray-100 space-y-2">
                          <h5 className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1.5">
                            <User className="w-4 h-4 text-emerald-600" /> Assigned Collection Agent
                          </h5>
                          {p.agent ? (
                            <div className="pt-1">
                              <p className="text-sm font-bold text-gray-900">{p.agent.name}</p>
                              <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium mt-1">
                                <Phone className="w-3.5 h-3.5" />
                                <span>{p.agent.phone || 'Contact provided on dispatch'}</span>
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs text-amber-600 font-medium pt-1">
                              Agent assignment in progress...
                            </p>
                          )}
                        </div>

                        {/* Pickup Address */}
                        <div className="p-4 bg-white rounded-xl border border-gray-100 space-y-2">
                          <h5 className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-emerald-600" /> Doorstep Address
                          </h5>
                          <div className="text-xs text-gray-700 leading-relaxed pt-1">
                            <p className="font-semibold">{p.address?.street}</p>
                            <p>{p.address?.landmark ? `Near: ${p.address.landmark}` : ''}</p>
                            <p>{p.address?.city} - {p.address?.pincode}</p>
                          </div>
                        </div>

                        {/* Weight & Value Breakdown */}
                        <div className="p-4 bg-white rounded-xl border border-gray-100 space-y-2">
                          <h5 className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1.5">
                            <DollarSign className="w-4 h-4 text-emerald-600" /> Weighing & Payout
                          </h5>
                          <div className="space-y-1 text-xs pt-1">
                            <div className="flex justify-between">
                              <span className="text-gray-500">Estimated Weight:</span>
                              <span className="font-medium text-gray-800">{formatWeight(p.listing?.totalEstimatedWeight || 0)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500">Verified Weight:</span>
                              <span className="font-bold text-emerald-700">
                                {p.actualWeight ? formatWeight(p.actualWeight) : 'Pending Doorstep Scale'}
                              </span>
                            </div>
                            <div className="flex justify-between pt-1 border-t border-gray-100 font-bold">
                              <span>Final Payout:</span>
                              <span className="text-emerald-700">
                                {p.actualValue ? formatCurrency(p.actualValue) : formatCurrency(p.listing?.totalEstimatedValue || 0)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {p.agentNotes && (
                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
                          <strong>Agent Notes:</strong> {p.agentNotes}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
