import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Package, DollarSign, Clock, CheckCircle2, ArrowRight, PlusCircle, 
  Wallet as WalletIcon, Truck, MapPin 
} from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import StatCard from '../../components/dashboard/StatCard'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import useAuth from '../../hooks/useAuth'
import { getMyPickups } from '../../api/pickupApi'
import { getWallet } from '../../api/paymentApi'
import { formatCurrency, formatWeight, formatDate } from '../../utils/formatters'

export default function CustomerDashboard() {
  const { user } = useAuth()
  const [pickups, setPickups] = useState([])
  const [wallet, setWallet] = useState({ balance: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getMyPickups().catch(() => ({ data: { data: { pickups: [] } } })),
      getWallet().catch(() => ({ data: { data: { wallet: { balance: 0 } } } })),
    ])
      .then(([pickupsRes, walletRes]) => {
        setPickups(pickupsRes.data?.data?.pickups || [])
        setWallet(walletRes.data?.data?.wallet || { balance: 0 })
      })
      .finally(() => setLoading(false))
  }, [])

  const completedPickups = pickups.filter((p) => p.status === 'completed')
  const pendingPickups = pickups.filter((p) => p.status !== 'completed' && p.status !== 'cancelled')
  const totalScrapSold = completedPickups.reduce((acc, p) => acc + (p.actualWeight || 0), 0)
  const totalEarned = completedPickups.reduce((acc, p) => acc + (p.actualValue || 0), 0)

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
              Welcome back, {user?.name}! 👋
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Track your scrap pickups, environmental impact, and instant payouts.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/sell-scrap"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-sm transition"
            >
              <PlusCircle className="w-4 h-4" />
              Sell Scrap
            </Link>
            <Link
              to="/wallet"
              className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-gray-800 font-semibold px-4 py-2.5 rounded-xl transition"
            >
              <WalletIcon className="w-4 h-4 text-emerald-600" />
              Wallet: {formatCurrency(wallet.balance)}
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Scrap Sold"
            value={formatWeight(totalScrapSold)}
            icon={Package}
            color="primary"
            subtitle="Recycled via SmartWaste"
          />
          <StatCard
            title="Total Money Earned"
            value={formatCurrency(totalEarned)}
            icon={DollarSign}
            color="green"
            subtitle="Direct payouts"
          />
          <StatCard
            title="Active Pickups"
            value={pendingPickups.length}
            icon={Clock}
            color="amber"
            subtitle="Scheduled or in route"
          />
          <StatCard
            title="Completed Collections"
            value={completedPickups.length}
            icon={CheckCircle2}
            color="blue"
            subtitle="Verified doorstep pickups"
          />
        </div>

        {/* Recent Pickups & Quick Actions */}
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">Recent Pickup Requests</h2>
              <Link to="/track-pickup" className="text-xs font-semibold text-emerald-600 hover:underline">
                View All Trackers
              </Link>
            </div>

            {loading ? (
              <div className="py-12 flex justify-center">
                <LoadingSpinner size="md" />
              </div>
            ) : pickups.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-gray-200 rounded-xl">
                <Truck className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-700">No scrap collection scheduled yet</p>
                <p className="text-xs text-gray-400 mt-1">Book your first free doorstep collection today!</p>
                <Link
                  to="/sell-scrap"
                  className="mt-4 inline-flex items-center gap-1.5 bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-emerald-700 transition"
                >
                  Sell Scrap Now
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase">
                      <th className="pb-3">Pickup ID</th>
                      <th className="pb-3">Scheduled</th>
                      <th className="pb-3">Est. Weight</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {pickups.slice(0, 5).map((p) => (
                      <tr key={p._id} className="hover:bg-slate-50">
                        <td className="py-3 font-mono text-xs font-semibold text-gray-800">
                          #{p._id.slice(-6)}
                        </td>
                        <td className="py-3 text-xs text-gray-600">
                          {formatDate(p.scheduledDate)} ({p.timeSlot})
                        </td>
                        <td className="py-3 text-xs font-medium text-gray-800">
                          {formatWeight(p.listing?.totalEstimatedWeight || 0)}
                        </td>
                        <td className="py-3">
                          <Badge status={p.status} />
                        </td>
                        <td className="py-3 text-right">
                          <Link
                            to="/track-pickup"
                            className="inline-flex items-center gap-1 text-xs text-emerald-700 font-semibold hover:underline"
                          >
                            Track <ArrowRight className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick Actions & Tips */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-gradient-to-br from-emerald-800 to-emerald-950 text-white p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-bold text-lg">Direct Household Selling</h3>
              <p className="text-xs text-emerald-200 leading-relaxed">
                By bypassing informal middlemen, SmartWaste ensures you get authentic industrial rates with zero deduction on digital weights.
              </p>
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 text-xs font-bold text-emerald-300 hover:text-white"
              >
                Check Today's Price List <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
              <h3 className="font-bold text-sm text-gray-800">Quick Navigation</h3>
              <div className="space-y-2">
                <Link
                  to="/sell-scrap"
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 text-sm font-semibold text-gray-700 hover:text-emerald-800 transition"
                >
                  <span>Book Doorstep Pickup</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  to="/track-pickup"
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 text-sm font-semibold text-gray-700 hover:text-emerald-800 transition"
                >
                  <span>Track Pickup Status</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  to="/wallet"
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 text-sm font-semibold text-gray-700 hover:text-emerald-800 transition"
                >
                  <span>Wallet & Payouts</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  to="/history"
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 text-sm font-semibold text-gray-700 hover:text-emerald-800 transition"
                >
                  <span>Collection History</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
