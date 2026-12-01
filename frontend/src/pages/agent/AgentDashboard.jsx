
import React, { useState, useEffect } from 'react'
import {
  Truck, CheckCircle, Clock, MapPin, Phone, Scale,
  DollarSign, RefreshCw, Search, PackageSearch
} from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import StatCard from '../../components/dashboard/StatCard'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import useToast from '../../hooks/useToast'
import useAuth from '../../hooks/useAuth'
import {
  getAgentPickups,
  getAvailablePickups,
  acceptPickup,
  updatePickupStatus,
  updateWeight
} from '../../api/pickupApi'
import { getCategories } from '../../api/scrapApi'
import {
  formatCurrency,
  formatWeight,
  formatDate
} from '../../utils/formatters'

export default function AgentDashboard() {
  const { user } = useAuth()
  const { showToast } = useToast()

  const [pickups, setPickups] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategories, setSelectedCategories] = useState([])
  const [availablePickups, setAvailablePickups] = useState([])

  const [loading, setLoading] = useState(true)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [searchLoading, setSearchLoading] = useState(false)
  const [acceptingPickupId, setAcceptingPickupId] = useState(null)

  const [activeTab, setActiveTab] = useState('assigned')

  // Weight Modal
  const [selectedPickup, setSelectedPickup] = useState(null)
  const [actualWeight, setActualWeight] = useState('')
  const [agentNotes, setAgentNotes] = useState('')
  const [submittingWeight, setSubmittingWeight] = useState(false)

  const fetchPickups = async () => {
    setLoading(true)

    try {
      const res = await getAgentPickups()
      setPickups(res.data?.data?.pickups || [])
    } catch (err) {
      console.error(err)
      showToast('Failed to load assigned pickups.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    setCategoriesLoading(true)

    try {
      const res = await getCategories()
      setCategories(res.data?.data?.categories || [])
    } catch (err) {
      console.error(err)
      showToast('Failed to load scrap categories.', 'error')
    } finally {
      setCategoriesLoading(false)
    }
  }

  useEffect(() => {
    fetchPickups()
    fetchCategories()
  }, [])

  const toggleCategory = (categoryId) => {
    setSelectedCategories((previous) =>
      previous.includes(categoryId)
        ? previous.filter((id) => id !== categoryId)
        : [...previous, categoryId]
    )
  }

  // Find requests containing the selected materials
  const handleSearchPickups = async () => {
    if (selectedCategories.length === 0) {
      showToast('Please select at least one material.', 'error')
      return
    }

    setSearchLoading(true)

    try {
      console.log('Selected category IDs:', selectedCategories)

      const res = await getAvailablePickups(selectedCategories)

      console.log('Available pickups response:', res.data)

      setAvailablePickups(res.data?.data?.pickups || [])
    } catch (err) {
      console.error('Backend error:', err.response?.data)
      console.error('HTTP status:', err.response?.status)
      console.error('Full error:', err)

      showToast(
        err.response?.data?.message || 'Failed to find available pickups.',
        'error'
      )
    } finally {
      setSearchLoading(false)
    }
  }

  // Claim a pickup and assign it to the logged-in collector
  const handleAcceptPickup = async (pickupId) => {
    setAcceptingPickupId(pickupId)

    try {
      await acceptPickup(pickupId)

      showToast('Pickup accepted and assigned to you!', 'success')

      setAvailablePickups((previous) =>
        previous.filter((pickup) => pickup._id !== pickupId)
      )

      await fetchPickups()
    } catch (err) {
      showToast(
        err.response?.data?.message ||
          'This pickup may already have been accepted by another collector.',
        'error'
      )

      // Refresh search results in case another collector claimed it
      handleSearchPickups()
    } finally {
      setAcceptingPickupId(null)
    }
  }

  const handleStatusChange = async (pickupId, newStatus) => {
    try {
      await updatePickupStatus(pickupId, newStatus)

      showToast(
        `Status updated to ${newStatus.replace(/_/g, ' ')}!`,
        'success'
      )

      fetchPickups()
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to update status',
        'error'
      )
    }
  }

  const handleSaveWeight = async (e) => {
    e.preventDefault()

    if (!selectedPickup || !actualWeight) return

    setSubmittingWeight(true)

    try {
      await updateWeight(selectedPickup._id, {
        actualWeight: parseFloat(actualWeight),
        agentNotes
      })

      showToast(
        'Verified weight and final payable value saved!',
        'success'
      )

      setSelectedPickup(null)
      setActualWeight('')
      setAgentNotes('')

      fetchPickups()
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to update weight',
        'error'
      )
    } finally {
      setSubmittingWeight(false)
    }
  }

  const assignedList = pickups.filter(
    (p) => p.status !== 'completed' && p.status !== 'cancelled'
  )

  const completedList = pickups.filter(
    (p) => p.status === 'completed'
  )

  const totalCollectedWeight = completedList.reduce(
    (acc, p) => acc + (p.actualWeight || 0),
    0
  )

  const totalCompletedValue = completedList.reduce(
    (acc, p) => acc + (p.actualValue || 0),
    0
  )

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <header className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-emerald-300 uppercase">
              Field Operations
            </span>

            <h1 className="text-3xl font-extrabold mt-1">
              Collection Agent Portal
            </h1>

            <p className="text-emerald-100 text-sm mt-1">
              Logged in as <strong className="text-white">{user?.name}</strong>
              {' '}• Doorstep Weighing & Inspection
            </p>
          </div>

          <button
            onClick={() => {
              fetchPickups()
              if (activeTab === 'find') handleSearchPickups()
            }}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-4 py-2 rounded-xl border border-white/20 transition self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh List
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-8">

        {/* Dashboard Statistics */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Pending Pickups"
            value={assignedList.length}
            icon={Clock}
            color="amber"
            subtitle="Your assigned queue"
          />

          <StatCard
            title="Completed Collections"
            value={completedList.length}
            icon={CheckCircle}
            color="green"
            subtitle="Successfully verified"
          />

          <StatCard
            title="Total Scrap Collected"
            value={formatWeight(totalCollectedWeight)}
            icon={Scale}
            color="primary"
            subtitle="Aggregated weight"
          />

          <StatCard
            title="Payouts Facilitated"
            value={formatCurrency(totalCompletedValue)}
            icon={DollarSign}
            color="blue"
            subtitle="Total customer payouts"
          />
        </div>

        {/* Dashboard Tabs */}
        <div className="flex flex-wrap border-b border-gray-200">
          <button
            onClick={() => setActiveTab('assigned')}
            className={`py-3 px-5 text-sm font-bold border-b-2 transition ${
              activeTab === 'assigned'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Assigned Pickups ({assignedList.length})
          </button>

          <button
            onClick={() => setActiveTab('find')}
            className={`py-3 px-5 text-sm font-bold border-b-2 transition ${
              activeTab === 'find'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Find Pickups
          </button>

          <button
            onClick={() => setActiveTab('completed')}
            className={`py-3 px-5 text-sm font-bold border-b-2 transition ${
              activeTab === 'completed'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Completed ({completedList.length})
          </button>
        </div>

        {/* FIND PICKUPS TAB */}
        {activeTab === 'find' && (
          <div className="space-y-6">

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-2">
                <PackageSearch className="w-6 h-6 text-emerald-600" />
                <h2 className="text-xl font-bold text-gray-900">
                  Select Materials You Collect
                </h2>
              </div>

              <p className="text-sm text-gray-500 mb-6">
                Select the scrap categories you are interested in collecting.
                We will find customer requests containing those materials.
              </p>

              {categoriesLoading ? (
                <div className="py-8 flex justify-center">
                  <LoadingSpinner size="lg" />
                </div>
              ) : categories.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No active scrap categories are available.
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {categories.map((category) => {
                    const checked = selectedCategories.includes(category._id)

                    return (
                      <label
                        key={category._id}
                        className={`flex items-center justify-between gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${
                          checked
                            ? 'border-emerald-600 bg-emerald-50'
                            : 'border-gray-200 hover:border-emerald-300'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-gray-900">
                            {category.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatCurrency(category.pricePerKg)} / kg
                          </p>
                        </div>

                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCategory(category._id)}
                          className="w-5 h-5 accent-emerald-600"
                        />
                      </label>
                    )
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-5 border-t border-gray-100">
                <p className="text-sm text-gray-600">
                  Selected: <strong>{selectedCategories.length}</strong> materials
                </p>

                <button
                  onClick={handleSearchPickups}
                  disabled={
                    selectedCategories.length === 0 ||
                    searchLoading ||
                    categoriesLoading
                  }
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm disabled:opacity-50 transition"
                >
                  {searchLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  Find Matching Pickups
                </button>
              </div>
            </div>

            {/* Matching Pickup Requests */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Available Pickup Requests ({availablePickups.length})
              </h2>

              {searchLoading ? (
                <div className="py-16 flex justify-center">
                  <LoadingSpinner size="lg" />
                </div>
              ) : availablePickups.length === 0 ? (
                <div className="bg-white p-10 text-center rounded-2xl border border-dashed border-gray-200">
                  <PackageSearch className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-700 font-semibold text-sm">
                    No matching pickup requests found.
                  </p>
                  <p className="text-gray-500 text-xs mt-2">
                    Select materials and search to find customer requests.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {availablePickups.map((p) => {
                    const listing = p.listing
                    const address = p.address || listing?.pickupAddress || {}

                    return (
                      <div
                        key={p._id}
                        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-xs font-bold text-gray-500 bg-slate-100 px-2.5 py-1 rounded-md">
                              #{p._id.slice(-6).toUpperCase()}
                            </span>
                            <Badge status={p.status} />
                          </div>

                          <p className="text-xs text-gray-500">
                            Scheduled: <strong>{formatDate(p.scheduledDate || listing?.preferredDate)}</strong>
                            {' '}({(p.timeSlot || listing?.preferredTimeSlot || '').toUpperCase()})
                          </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-5">
                          {/* Customer */}
                          <div className="p-4 bg-slate-50 rounded-xl space-y-2">
                            <p className="text-[10px] font-bold text-gray-400 uppercase">
                              Customer
                            </p>

                            <p className="text-sm font-bold text-gray-900">
                              {p.customer?.name || 'Customer'}
                            </p>

                            <p className="text-xs text-gray-600 flex items-center gap-1">
                              <Phone className="w-3.5 h-3.5 text-emerald-600" />
                              {p.customer?.phone || 'No phone provided'}
                            </p>
                          </div>

                          {/* Address */}
                          <div className="p-4 bg-slate-50 rounded-xl space-y-2">
                            <p className="text-[10px] font-bold text-gray-400 uppercase">
                              Pickup Address
                            </p>

                            <p className="text-xs font-semibold text-gray-800">
                              {address.street || 'Address not provided'}
                            </p>

                            {address.landmark && (
                              <p className="text-xs text-gray-500">
                                Landmark: {address.landmark}
                              </p>
                            )}

                            <p className="text-xs text-gray-500">
                              {[address.city, address.state, address.pincode]
                                .filter(Boolean)
                                .join(', ')}
                            </p>
                          </div>

                          {/* Estimated details */}
                          <div className="p-4 bg-slate-50 rounded-xl space-y-2">
                            <p className="text-[10px] font-bold text-gray-400 uppercase">
                              Estimated Details
                            </p>

                            <p className="text-xs text-gray-600">
                              Total Weight:{' '}
                              <strong>
                                {formatWeight(listing?.totalEstimatedWeight || 0)}
                              </strong>
                            </p>

                            <p className="text-xs text-gray-600">
                              Estimated Value:{' '}
                              <strong className="text-emerald-700">
                                {formatCurrency(listing?.totalEstimatedValue || 0)}
                              </strong>
                            </p>
                          </div>
                        </div>

                        {/* Requested materials */}
                        <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-4">
                          <p className="text-xs font-bold text-emerald-800 mb-3">
                            CUSTOMER'S SCRAP MATERIALS
                          </p>

                          <div className="space-y-2">
                            {(listing?.items || []).map((item, index) => (
                              <div
                                key={item._id || index}
                                className="flex flex-wrap items-center justify-between gap-2 text-xs"
                              >
                                <span className="font-semibold text-gray-800">
                                  {item.category?.name || 'Scrap material'}
                                </span>

                                <span className="text-gray-600">
                                  {item.estimatedWeight} kg • {item.condition || 'good'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-end pt-1">
                          <button
                            onClick={() => handleAcceptPickup(p._id)}
                            disabled={acceptingPickupId === p._id}
                            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl text-sm disabled:opacity-50 transition"
                          >
                            {acceptingPickupId === p._id ? (
                              <LoadingSpinner size="sm" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                            Accept This Pickup
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ASSIGNED AND COMPLETED TABS */}
        {(activeTab === 'assigned' || activeTab === 'completed') && (
          loading ? (
            <div className="py-20 flex justify-center">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            (activeTab === 'assigned' ? assignedList : completedList).length === 0 ? (
              <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200">
                <Truck className="w-12 h-12 text-gray-300 mx-auto mb-2" />

                <p className="text-gray-600 font-semibold text-sm">
                  {activeTab === 'assigned'
                    ? 'No pending collection requests.'
                    : 'No completed collections yet.'}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {(activeTab === 'assigned' ? assignedList : completedList).map((p) => (
                  <div
                    key={p._id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6"
                  >
                    {/* Pickup Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold text-gray-500 bg-slate-100 px-2.5 py-1 rounded-md">
                          #{p._id.slice(-6).toUpperCase()}
                        </span>
                        <Badge status={p.status} />
                      </div>

                      <div className="text-xs text-gray-500">
                        Scheduled: <strong>{formatDate(p.scheduledDate)}</strong>
                        {' '}({p.timeSlot?.toUpperCase()})
                      </div>
                    </div>

                    {/* Pickup Details */}
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="p-4 bg-slate-50 rounded-xl space-y-1">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">
                          Customer Contact
                        </p>

                        <p className="text-sm font-bold text-gray-900">
                          {p.customer?.name}
                        </p>

                        <p className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                          <Phone className="w-3.5 h-3.5 text-emerald-600" />
                          {p.customer?.phone || 'No phone provided'}
                        </p>

                        <p className="text-xs text-gray-500">
                          {p.customer?.email}
                        </p>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-xl space-y-1">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">
                          Doorstep Address
                        </p>

                        <p className="text-xs font-semibold text-gray-800">
                          {p.address?.street}
                        </p>

                        {p.address?.landmark && (
                          <p className="text-xs text-gray-500">
                            Landmark: {p.address.landmark}
                          </p>
                        )}

                        <p className="text-xs text-gray-500">
                          {p.address?.city} - {p.address?.pincode}
                        </p>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-xl space-y-1">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">
                          Weights & Value
                        </p>

                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500">Est. Weight:</span>
                          <span className="font-bold">
                            {formatWeight(p.listing?.totalEstimatedWeight || 0)}
                          </span>
                        </div>

                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500">Actual Weight:</span>
                          <span className="font-bold text-emerald-700">
                            {p.actualWeight
                              ? formatWeight(p.actualWeight)
                              : 'Not Entered'}
                          </span>
                        </div>

                        <div className="flex justify-between text-xs pt-1 border-t border-gray-200">
                          <span className="text-gray-500">Payable Amount:</span>
                          <span className="font-extrabold text-emerald-700">
                            {p.actualValue
                              ? formatCurrency(p.actualValue)
                              : `Est. ${formatCurrency(p.listing?.totalEstimatedValue || 0)}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status Actions */}
                    {activeTab === 'assigned' && (
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <span className="text-xs font-bold text-gray-500 uppercase mr-1">
                          Update Status:
                        </span>

                        {p.status === 'assigned' && (
                          <button
                            onClick={() => handleStatusChange(p._id, 'accepted')}
                            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition"
                          >
                            Accept Request
                          </button>
                        )}

                        {p.status === 'accepted' && (
                          <button
                            onClick={() => handleStatusChange(p._id, 'on_the_way')}
                            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition"
                          >
                            Start Route (On The Way)
                          </button>
                        )}

                        {p.status === 'on_the_way' && (
                          <button
                            onClick={() => handleStatusChange(p._id, 'arrived')}
                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition"
                          >
                            Mark Arrived at Doorstep
                          </button>
                        )}

                        {p.status === 'arrived' && (
                          <button
                            onClick={() => {
                              setSelectedPickup(p)
                              setActualWeight(
                                p.actualWeight || p.listing?.totalEstimatedWeight || ''
                              )
                            }}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                          >
                            <Scale className="w-4 h-4" />
                            Weigh Scrap on Scale
                          </button>
                        )}

                        {p.status === 'scrap_collected' && (
                          <button
                            onClick={() => handleStatusChange(p._id, 'completed')}
                            className="px-4 py-2 bg-green-700 hover:bg-green-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Finalize & Trigger Payout
                          </button>
                        )}

                        {p.status !== 'scrap_collected' && p.status !== 'arrived' && (
                          <button
                            onClick={() => {
                              setSelectedPickup(p)
                              setActualWeight(
                                p.actualWeight || p.listing?.totalEstimatedWeight || ''
                              )
                            }}
                            className="px-3 py-1.5 border border-gray-300 text-gray-700 hover:bg-slate-50 rounded-lg text-xs font-medium transition"
                          >
                            Log Weighing
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          )
        )}
      </main>

      {/* Actual Weight Weighing Modal */}
      {selectedPickup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900">
              Doorstep Scale Verification
            </h3>

            <p className="text-xs text-gray-500">
              Enter verified digital scale weight for Pickup #
              {selectedPickup._id.slice(-6).toUpperCase()}.
            </p>

            <form onSubmit={handleSaveWeight} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">
                  Verified Total Weight (kg)
                </label>

                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  placeholder="e.g. 18.5"
                  value={actualWeight}
                  onChange={(e) => setActualWeight(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">
                  Inspection Notes & Comments
                </label>

                <textarea
                  rows="2"
                  placeholder="Material condition, clean sorting, digital scale calibration OK..."
                  value={agentNotes}
                  onChange={(e) => setAgentNotes(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPickup(null)}
                  className="w-1/2 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submittingWeight}
                  className="w-1/2 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  {submittingWeight
                    ? <LoadingSpinner size="sm" />
                    : 'Confirm Weighing'}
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
