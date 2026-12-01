import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CreditCard, ArrowLeft, RefreshCw, ArrowDownRight, ArrowUpRight } from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getAllTransactions } from '../../api/adminApi'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState('all')

  const fetchTransactions = () => {
    setLoading(true)
    const params = {}
    if (typeFilter !== 'all') params.type = typeFilter

    getAllTransactions(params)
      .then((res) => {
        setTransactions(res.data?.data?.transactions || [])
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchTransactions()
  }, [typeFilter])

  const totalDisbursed = transactions
    .filter((t) => t.type === 'credit' && t.status === 'completed')
    .reduce((acc, t) => acc + (t.amount || 0), 0)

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
            <h1 className="text-3xl font-extrabold">Financial Audit & Payouts</h1>
            <p className="text-emerald-100 text-xs mt-1">
              Complete transaction ledger of scrap payouts, UPI transfers, and wallet settlements.
            </p>
          </div>
          <button
            onClick={fetchTransactions}
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs px-3.5 py-2 rounded-xl border border-white/20 transition self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        {/* Filters */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            {['all', 'credit', 'debit'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                  typeFilter === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-gray-600 hover:bg-slate-200'
                }`}
              >
                {t === 'all' ? 'All Transactions' : t === 'credit' ? 'Scrap Payouts (Credits)' : 'Withdrawals (Debits)'}
              </button>
            ))}
          </div>

          <div className="text-xs text-gray-500 font-medium">
            Total Payouts Audited: <strong className="text-emerald-700">{formatCurrency(totalDisbursed)}</strong>
          </div>
        </div>

        {/* Ledger Table */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200">
            <CreditCard className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-600">No transactions recorded yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase">
                    <th className="py-3.5 px-6">Tx ID</th>
                    <th className="py-3.5 px-6">Date</th>
                    <th className="py-3.5 px-6">Customer</th>
                    <th className="py-3.5 px-6">Type</th>
                    <th className="py-3.5 px-6">Method</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {transactions.map((tx) => {
                    const isCredit = tx.type === 'credit'
                    return (
                      <tr key={tx._id} className="hover:bg-slate-50">
                        <td className="py-4 px-6 font-mono text-xs font-bold text-gray-800">
                          #{tx._id.slice(-6).toUpperCase()}
                        </td>
                        <td className="py-4 px-6 text-xs text-gray-500">{formatDate(tx.createdAt)}</td>
                        <td className="py-4 px-6 text-xs font-semibold text-gray-900">
                          {tx.customer?.name || 'Customer'}
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              isCredit ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {tx.type}
                          </span>
                        </td>
                        <td className="py-4 px-6 font-mono text-xs uppercase text-gray-600">
                          {tx.paymentMethod || 'UPI'}
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              tx.status === 'completed'
                                ? 'bg-green-100 text-green-700'
                                : tx.status === 'failed'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                        <td
                          className={`py-4 px-6 text-right font-extrabold text-xs ${
                            isCredit ? 'text-emerald-700' : 'text-slate-800'
                          }`}
                        >
                          {isCredit ? `+${formatCurrency(tx.amount)}` : `-${formatCurrency(tx.amount)}`}
                        </td>
                      </tr>
                    )
                  })}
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
