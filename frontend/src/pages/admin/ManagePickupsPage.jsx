import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Truck, ArrowLeft, RefreshCw, User, Calendar, MapPin, CheckCircle, Clock } from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import useToast from '../../hooks/useToast'
import { getAllPickups, assignAgent, getUsers } from '../../api/adminApi'
import { formatCurrency, formatWeight, formatDate } from '../../utils/formatters'

export default function ManagePickupsPage() {
  const [pickups, setPickups] = useState([])
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedPickup, setSelectedPickup] = useState(null)
  const [selectedAgentId, setSelectedAgentId] = useState('')
  const [submittingAssign, setSubmittingAssign] = useState(false)

  const { showToast } = useToast()

  const loadData = () => {
    setLoading(true)
    const params = {}
    if (statusFilter !== 'all') params.status = statusFilter

    Promise.all([
      getAllPickups(params).catch(() => ({ data: { data: { pickups: [] } } })),
      getUsers({ role: 'agent' }).catch(() => ({ data: { data: { users: [] } } })),
    ])
      .then(([pRes, aRes]) => {
        setPickups(pRes.data?.data?.pickups || [])
        setAgents(aRes.data?.data?.users || [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [statusFilter])

  const handleAssign = async (e) => {
    e.preventDefault()
    if (!selectedPickup || !selectedAgentId) return

    setSubmittingAssign(true)
    try {
      await assignAgent({
        pickupId: selectedPickup._id,
        agentId: selectedAgentId,
      })
      showToast('Collection agent assigned successfully!', 'success')
      setSelectedPickup(null)
      setSelectedAgentId('')
      loadData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to assign agent', 'error')
    } finally {
      setSubmittingAssign(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <header className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link to="/admin" className="text-xs text-emerald-300 hover:underline flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" /> Back to Dashboard
              </Link>
            </div>
            <h1 className="text-3xl font-extrabold">Doorstep Pickups & Route Dispatch</h1>
            <p className="text-emerald-100 text-xs mt-1">
              Assign certified collection agents and audit field doorstep weighing.
            </p>
          </div>
          <button
            onClick={loadData}
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs px-3.5 py-2 rounded-xl border border-white/20 transition self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Queue
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        {/* Status Filters */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {['all', 'assigned', 'accepted', 'on_the_way', 'arrived', 'scrap_collected', 'completed'].map((s) => (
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
            Total {pickups.length} pickups in view
          </span>
        </div>

        {/* Pickups Table */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : pickups.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200">
            <Truck className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-600">No pickups match the selected criteria.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase">
                    <th className="py-3.5 px-6">Pickup ID</th>
                    <th className="py-3.5 px-6">Customer</th>
                    <th className="py-3.5 px-6">Scheduled</th>
                    <th className="py-3.5 px-6">Assigned Agent</th>
                    <th className="py-3.5 px-6">Weight (Est/Actual)</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-right">Dispatch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pickups.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="py-4 px-6 font-mono text-xs font-bold text-gray-800">
                        #{p._id.slice(-6).toUpperCase()}
                      </td>

                      <td className="py-4 px-6">
                        <p className="text-xs font-bold text-gray-900">{p.customer?.name}</p>
                        <p className="text-[11px] text-gray-500">{p.customer?.phone || p.customer?.email}</p>
                      </td>

                      <td className="py-4 px-6 text-xs text-gray-600">
                        <p className="font-medium">{formatDate(p.scheduledDate)}</p>
                        <p className="text-[11px] text-gray-400 capitalize">{p.timeSlot}</p>
                      </td>

                      <td className="py-4 px-6 text-xs">
                        {p.agent ? (
                          <div>
                            <p className="font-bold text-gray-800">{p.agent.name}</p>
                            <p className="text-[11px] text-gray-400">{p.agent.phone}</p>
                          </div>
                        ) : (
                          <span className="text-xs text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded">
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-6 text-xs">
                        <p className="text-gray-500">
                          Est: {formatWeight(p.listing?.totalEstimatedWeight || 0)}
                        </p>
                        {p.actualWeight && (
                          <p className="font-bold text-emerald-700">
                            Act: {formatWeight(p.actualWeight)}
                          </p>
                        )}
                      </td>

                      <td className="py-4 px-6">
                        <Badge status={p.status} />
                      </td>

                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => {
                            setSelectedPickup(p)
                            setSelectedAgentId(p.agent?._id || '')
                          }}
                          className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white rounded-lg text-xs font-bold transition"
                        >
                          {p.agent ? 'Reassign' : 'Assign Agent'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Assign Agent Modal */}
      {selectedPickup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900">Assign Collection Agent</h3>
            <p className="text-xs text-gray-500">
              Assign certified field collection agent for Pickup #{selectedPickup._id.slice(-6).toUpperCase()}.
            </p>

            <form onSubmit={handleAssign} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Select Agent</label>
                <select
                  required
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs bg-white"
                >
                  <option value="">-- Choose an agent --</option>
                  {agents.map((ag) => (
                    <option key={ag._id} value={ag._id}>
                      {ag.name} ({ag.phone || ag.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPickup(null)}
                  className="w-1/2 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAssign || !selectedAgentId}
                  className="w-1/2 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  {submittingAssign ? <LoadingSpinner size="sm" /> : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
