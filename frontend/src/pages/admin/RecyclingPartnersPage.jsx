import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Building2, Plus, CheckCircle2, ShieldAlert, ArrowLeft, RefreshCw, 
  Send, Package, FileText, Factory, Truck 
} from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import useToast from '../../hooks/useToast'
import { 
  getPartners, createPartner, verifyPartner, getBulkOrders, 
  createBulkOrder, updateBulkOrderStatus 
} from '../../api/partnerApi'
import { getAllCategories } from '../../api/adminApi'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function RecyclingPartnersPage() {
  const [partners, setPartners] = useState([])
  const [bulkOrders, setBulkOrders] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('partners')
  
  // Modals
  const [showAddPartnerModal, setShowAddPartnerModal] = useState(false)
  const [showBulkOrderModal, setShowBulkOrderModal] = useState(false)
  
  // Form states
  const [newPartner, setNewPartner] = useState({
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  })

  const [newOrder, setNewOrder] = useState({
    partnerId: '',
    categoryId: '',
    quantity: '',
    pricePerKg: '',
  })

  const [submitting, setSubmitting] = useState(false)
  const { showToast } = useToast()

  const loadData = () => {
    setLoading(true)
    Promise.all([
      getPartners().catch(() => ({ data: { data: { partners: [] } } })),
      getBulkOrders().catch(() => ({ data: { data: { orders: [] } } })),
      getAllCategories().catch(() => ({ data: { data: { categories: [] } } })),
    ])
      .then(([pRes, oRes, cRes]) => {
        setPartners(pRes.data?.data?.partners || [])
        setBulkOrders(oRes.data?.data?.orders || [])
        setCategories(cRes.data?.data?.categories || [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleVerify = async (id, name) => {
    try {
      await verifyPartner(id)
      showToast(`Partner ${name} successfully verified!`, 'success')
      loadData()
    } catch (err) {
      showToast('Verification failed', 'error')
    }
  }

  const handleCreatePartner = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await createPartner({
        companyName: newPartner.companyName,
        contactPerson: newPartner.contactPerson,
        email: newPartner.email,
        phone: newPartner.phone,
        address: {
          street: newPartner.street,
          city: newPartner.city,
          state: newPartner.state,
          pincode: newPartner.pincode,
        },
      })
      showToast('Recycling partner registered successfully!', 'success')
      setShowAddPartnerModal(false)
      setNewPartner({ companyName: '', contactPerson: '', email: '', phone: '', street: '', city: '', state: '', pincode: '' })
      loadData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create partner', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCreateBulkOrder = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await createBulkOrder({
        partner: newOrder.partnerId,
        categories: [
          {
            category: newOrder.categoryId,
            quantity: parseFloat(newOrder.quantity),
            pricePerKg: parseFloat(newOrder.pricePerKg),
          },
        ],
      })
      showToast('Bulk supply dispatch order created!', 'success')
      setShowBulkOrderModal(false)
      setNewOrder({ partnerId: '', categoryId: '', quantity: '', pricePerKg: '' })
      loadData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create bulk order', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateBulkOrderStatus(orderId, newStatus)
      showToast(`Order status updated to ${newStatus}!`, 'success')
      loadData()
    } catch (err) {
      showToast('Failed to update order status', 'error')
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
            <h1 className="text-3xl font-extrabold">Direct Recycling Supply Chain</h1>
            <p className="text-emerald-100 text-xs mt-1">
              Connect aggregated household recyclables directly to industrial smelters, paper mills, and polymer plants.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddPartnerModal(true)}
              className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-xs px-4 py-2 rounded-xl transition shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add Recycling Partner
            </button>
            <button
              onClick={() => setShowBulkOrderModal(true)}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-3.5 py-2 rounded-xl border border-white/20 transition"
            >
              <Truck className="w-3.5 h-3.5" /> Dispatch Bulk Order
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('partners')}
            className={`py-3 px-6 text-sm font-bold border-b-2 transition ${
              activeTab === 'partners'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Verified Recycling Mills ({partners.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3 px-6 text-sm font-bold border-b-2 transition ${
              activeTab === 'orders'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Bulk Supply Orders ({bulkOrders.length})
          </button>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : activeTab === 'partners' ? (
          partners.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200">
              <Factory className="w-12 h-12 text-gray-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-600">No recycling partners registered yet.</p>
              <p className="text-xs text-gray-400 mt-1">Register verified paper mills, smelters, or polymer buyers.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {partners.map((p) => (
                <div
                  key={p._id}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-base text-gray-900">{p.companyName}</h3>
                      {p.isVerified ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Verified Mill
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          Pending Audit
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Contact: {p.contactPerson}</p>
                    <p className="text-xs text-gray-500">{p.email} • {p.phone}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {p.address?.city}, {p.address?.state} - {p.address?.pincode}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs text-gray-400">Direct Mill Contract</span>
                    {!p.isVerified && (
                      <button
                        onClick={() => handleVerify(p._id, p.companyName)}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-800"
                      >
                        Verify Partner
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          bulkOrders.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200">
              <Truck className="w-12 h-12 text-gray-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-600">No bulk supply dispatches yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase">
                      <th className="py-3.5 px-6">Order ID</th>
                      <th className="py-3.5 px-6">Recycling Mill</th>
                      <th className="py-3.5 px-6">Materials & Quantity</th>
                      <th className="py-3.5 px-6">Total Value</th>
                      <th className="py-3.5 px-6">Status</th>
                      <th className="py-3.5 px-6 text-right">Dispatch Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {bulkOrders.map((bo) => (
                      <tr key={bo._id} className="hover:bg-slate-50">
                        <td className="py-4 px-6 font-mono text-xs font-bold text-gray-800">
                          #{bo._id.slice(-6).toUpperCase()}
                        </td>
                        <td className="py-4 px-6 text-xs font-semibold text-gray-900">
                          {bo.partner?.companyName || 'Recycling Partner'}
                        </td>
                        <td className="py-4 px-6 text-xs text-gray-600">
                          {bo.categories?.map((c, i) => (
                            <span key={i}>
                              {c.quantity} kg @ ₹{c.pricePerKg}/kg
                            </span>
                          ))}
                        </td>
                        <td className="py-4 px-6 text-xs font-extrabold text-emerald-700">
                          {formatCurrency(bo.totalValue || 0)}
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              bo.status === 'completed'
                                ? 'bg-green-100 text-green-700'
                                : bo.status === 'dispatched'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {bo.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          {bo.status === 'pending' && (
                            <button
                              onClick={() => handleUpdateOrderStatus(bo._id, 'approved')}
                              className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded text-xs font-bold"
                            >
                              Approve
                            </button>
                          )}
                          {bo.status === 'approved' && (
                            <button
                              onClick={() => handleUpdateOrderStatus(bo._id, 'dispatched')}
                              className="px-2.5 py-1 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded text-xs font-bold"
                            >
                              Mark Dispatched
                            </button>
                          )}
                          {bo.status === 'dispatched' && (
                            <button
                              onClick={() => handleUpdateOrderStatus(bo._id, 'completed')}
                              className="px-2.5 py-1 bg-green-50 text-green-700 hover:bg-green-100 rounded text-xs font-bold"
                            >
                              Mark Delivered
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        )}
      </main>

      {/* Add Partner Modal */}
      {showAddPartnerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900">Register Recycling Partner</h3>

            <form onSubmit={handleCreatePartner} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. EcoPolymers Ltd. / GreenPaper Mills"
                  value={newPartner.companyName}
                  onChange={(e) => setNewPartner({ ...newPartner, companyName: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">Contact Person</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mr. Sharma"
                    value={newPartner.contactPerson}
                    onChange={(e) => setNewPartner({ ...newPartner, contactPerson: e.target.value })}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">Phone</label>
                  <input
                    type="text"
                    required
                    placeholder="9876543210"
                    value={newPartner.phone}
                    onChange={(e) => setNewPartner({ ...newPartner, phone: e.target.value })}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="procurement@ecopolymers.com"
                  value={newPartner.email}
                  onChange={(e) => setNewPartner({ ...newPartner, email: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">City</label>
                  <input
                    type="text"
                    placeholder="Pune"
                    value={newPartner.city}
                    onChange={(e) => setNewPartner({ ...newPartner, city: e.target.value })}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">State</label>
                  <input
                    type="text"
                    placeholder="Maharashtra"
                    value={newPartner.state}
                    onChange={(e) => setNewPartner({ ...newPartner, state: e.target.value })}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">Pincode</label>
                  <input
                    type="text"
                    placeholder="411001"
                    value={newPartner.pincode}
                    onChange={(e) => setNewPartner({ ...newPartner, pincode: e.target.value })}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddPartnerModal(false)}
                  className="w-1/2 py-2 rounded-xl border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-1/2 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  {submitting ? <LoadingSpinner size="sm" /> : 'Register Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Bulk Order Modal */}
      {showBulkOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900">Dispatch Bulk Scrap Supply</h3>

            <form onSubmit={handleCreateBulkOrder} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Select Partner Mill</label>
                <select
                  required
                  value={newOrder.partnerId}
                  onChange={(e) => setNewOrder({ ...newOrder, partnerId: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs bg-white"
                >
                  <option value="">-- Choose partner --</option>
                  {partners.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Scrap Category</label>
                <select
                  required
                  value={newOrder.categoryId}
                  onChange={(e) => setNewOrder({ ...newOrder, categoryId: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs bg-white"
                >
                  <option value="">-- Choose category --</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">Bulk Quantity (kg)</label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    required
                    placeholder="e.g. 1000"
                    value={newOrder.quantity}
                    onChange={(e) => setNewOrder({ ...newOrder, quantity: e.target.value })}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">Sale Rate (₹/kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    required
                    placeholder="e.g. 15"
                    value={newOrder.pricePerKg}
                    onChange={(e) => setNewOrder({ ...newOrder, pricePerKg: e.target.value })}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowBulkOrderModal(false)}
                  className="w-1/2 py-2 rounded-xl border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !newOrder.partnerId || !newOrder.categoryId}
                  className="w-1/2 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  {submitting ? <LoadingSpinner size="sm" /> : 'Confirm Dispatch'}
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
