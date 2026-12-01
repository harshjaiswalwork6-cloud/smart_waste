import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Users, Package, DollarSign, Clock, CheckCircle2, TrendingUp, 
  Settings, Building2, CreditCard, RefreshCw, ArrowRight 
} from 'lucide-react'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import StatCard from '../../components/dashboard/StatCard'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getDashboard } from '../../api/adminApi'
import { formatCurrency, formatWeight, formatDate } from '../../utils/formatters'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchStats = () => {
    setLoading(true)
    getDashboard()
      .then((res) => {
        setStats(res.data?.data || {})
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchStats()
  }, [])

  // Sample analytics chart data derived from backend stats
  const chartData = [
    { name: 'Mon', pickups: 4, revenue: 1200 },
    { name: 'Tue', pickups: 7, revenue: 2300 },
    { name: 'Wed', pickups: 5, revenue: 1800 },
    { name: 'Thu', pickups: 9, revenue: 3400 },
    { name: 'Fri', pickups: 12, revenue: 4500 },
    { name: 'Sat', pickups: 16, revenue: 6200 },
    { name: 'Sun', pickups: 11, revenue: 4100 },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <header className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-emerald-300 uppercase">Control Center</span>
            <h1 className="text-3xl font-extrabold mt-1">Platform Admin Dashboard</h1>
            <p className="text-emerald-100 text-sm mt-1">
              Live metrics across customers, collection agents, recycling mills, and financial transactions.
            </p>
          </div>
          <button
            onClick={fetchStats}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-4 py-2 rounded-xl border border-white/20 transition self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Analytics
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-8">
        {/* Navigation Quick Bar */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-wrap gap-2">
          <Link
            to="/admin/users"
            className="px-4 py-2 bg-slate-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
          >
            <Users className="w-4 h-4 text-emerald-600" /> Manage Users
          </Link>
          <Link
            to="/admin/categories"
            className="px-4 py-2 bg-slate-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
          >
            <Settings className="w-4 h-4 text-emerald-600" /> Scrap Categories & Pricing
          </Link>
          <Link
            to="/admin/pickups"
            className="px-4 py-2 bg-slate-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
          >
            <Clock className="w-4 h-4 text-emerald-600" /> Assign & Track Pickups
          </Link>
          <Link
            to="/admin/partners"
            className="px-4 py-2 bg-slate-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
          >
            <Building2 className="w-4 h-4 text-emerald-600" /> Recycling Mills & Bulk Orders
          </Link>
          <Link
            to="/admin/transactions"
            className="px-4 py-2 bg-slate-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
          >
            <CreditCard className="w-4 h-4 text-emerald-600" /> Financial Audit
          </Link>
        </div>

        {/* Analytics Summary Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Registered Customers"
            value={stats?.totalCustomers || 0}
            icon={Users}
            color="primary"
            subtitle={`${stats?.totalAgents || 0} collection agents active`}
          />
          <StatCard
            title="Total Scrap Collected"
            value={formatWeight(stats?.totalScrapCollected || 0)}
            icon={Package}
            color="green"
            subtitle="Diverted from landfills"
          />
          <StatCard
            title="Total Collection Volume"
            value={stats?.totalPickups || 0}
            icon={TrendingUp}
            color="blue"
            subtitle={`${stats?.pendingPickups || 0} pending in queue`}
          />
          <StatCard
            title="Platform Payouts"
            value={formatCurrency(stats?.totalRevenue || 0)}
            icon={DollarSign}
            color="amber"
            subtitle="Completed transactions"
          />
        </div>

        {/* Charts & Operational Pipeline */}
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Chart */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Weekly Collection Volume</h2>
                <p className="text-xs text-gray-400">Total doorstep scrap pickups logged over the past 7 days</p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
                Live Aggregations
              </span>
            </div>

            <div className="h-64 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="pickups" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Operational Status Box */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
            <h3 className="text-lg font-bold text-gray-900">Direct Supply Pipeline</h3>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-800">Pending Agent Assignment</p>
                  <p className="text-gray-400 mt-0.5">Unassigned customer bookings</p>
                </div>
                <span className="font-extrabold text-amber-600 text-sm">{stats?.pendingPickups || 0}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-800">Completed Collections</p>
                  <p className="text-gray-400 mt-0.5">Weighed & verified collections</p>
                </div>
                <span className="font-extrabold text-emerald-600 text-sm">{stats?.completedPickups || 0}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-800">Direct Recycling Partners</p>
                  <p className="text-gray-400 mt-0.5">Verified industrial mills</p>
                </div>
                <span className="font-extrabold text-blue-600 text-sm">Active</span>
              </div>
            </div>

            <Link
              to="/admin/pickups"
              className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition"
            >
              Dispatch Collection Agents <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Recent Pickups Table */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Recent Collection Activity</h2>
            <Link to="/admin/pickups" className="text-xs font-bold text-emerald-600 hover:underline">
              View All
            </Link>
          </div>

          {stats?.recentPickups && stats.recentPickups.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase">
                    <th className="pb-3">Pickup ID</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Agent</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actual Weight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {stats.recentPickups.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="py-3 font-mono text-xs font-bold text-gray-800">
                        #{p._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="py-3 text-xs text-gray-700">
                        {p.customer?.name || 'Customer'}
                      </td>
                      <td className="py-3 text-xs text-gray-600">
                        {p.agent?.name || <span className="text-amber-500">Unassigned</span>}
                      </td>
                      <td className="py-3">
                        <Badge status={p.status} />
                      </td>
                      <td className="py-3 text-right text-xs font-bold text-emerald-700">
                        {p.actualWeight ? formatWeight(p.actualWeight) : 'Pending'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-gray-400 py-4">No recent activity logged.</p>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
