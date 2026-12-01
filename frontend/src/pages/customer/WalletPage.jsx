import React, { useState, useEffect } from 'react'
import { 
  Wallet as WalletIcon, ArrowDownRight, ArrowUpRight, Plus, 
  Send, ShieldCheck, CheckCircle2, AlertCircle, RefreshCw 
} from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import useToast from '../../hooks/useToast'
import { getWallet, getPaymentHistory, requestWithdrawal } from '../../api/paymentApi'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function WalletPage() {
  const [wallet, setWallet] = useState({ balance: 0 })
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawMethod, setWithdrawMethod] = useState('upi')
  const [withdrawDetails, setWithdrawDetails] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { showToast } = useToast()

  const loadData = () => {
    setLoading(true)
    Promise.all([
      getWallet().catch(() => ({ data: { data: { wallet: { balance: 0 } } } })),
      getPaymentHistory().catch(() => ({ data: { data: { transactions: [] } } })),
    ])
      .then(([wRes, tRes]) => {
        setWallet(wRes.data?.data?.wallet || { balance: 0 })
        setTransactions(tRes.data?.data?.transactions || [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleWithdraw = async (e) => {
    e.preventDefault()
    const amt = parseFloat(withdrawAmount)
    if (!amt || amt <= 0) {
      showToast('Please enter a valid amount.', 'error')
      return
    }
    if (amt > wallet.balance) {
      showToast('Withdrawal amount exceeds your current wallet balance.', 'error')
      return
    }

    setSubmitting(true)
    try {
      await requestWithdrawal({
        amount: amt,
        paymentMethod: withdrawMethod,
        details: withdrawDetails,
      })
      showToast(`Withdrawal of ${formatCurrency(amt)} initiated successfully via ${withdrawMethod.toUpperCase()}!`, 'success')
      setShowWithdrawModal(false)
      setWithdrawAmount('')
      setWithdrawDetails('')
      loadData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Withdrawal failed.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <header className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-emerald-300 uppercase">Payouts & Earnings</span>
            <h1 className="text-3xl font-extrabold mt-1">SmartWaste Wallet</h1>
            <p className="text-emerald-100 text-sm mt-1">
              Direct household payouts from doorstep scrap collections. Zero transaction fees.
            </p>
          </div>
          <button
            onClick={loadData}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-4 py-2 rounded-xl border border-white/20 transition self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-8">
        {/* Wallet Balance Card */}
        <div className="bg-gradient-to-br from-emerald-700 via-emerald-800 to-green-900 text-white p-8 rounded-3xl shadow-lg border border-emerald-600/30 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="flex items-center gap-2 text-emerald-200 text-xs font-bold uppercase tracking-wider">
              <WalletIcon className="w-4 h-4" /> Available Earnings Balance
            </div>
            <p className="text-4xl sm:text-5xl font-extrabold text-white mt-3">
              {formatCurrency(wallet.balance)}
            </p>
            <p className="text-xs text-emerald-100 mt-2">
              Ready for instant transfer to your UPI VPA or verified bank account.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-end items-stretch sm:items-center">
            <button
              onClick={() => setShowWithdrawModal(true)}
              disabled={wallet.balance <= 0}
              className="inline-flex items-center justify-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-bold px-6 py-3.5 rounded-xl shadow-md disabled:opacity-40 transition"
            >
              <Send className="w-4 h-4" /> Withdraw Earnings
            </button>
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-xl font-bold text-gray-900">Transaction History</h2>

          {loading ? (
            <div className="py-12 flex justify-center">
              <LoadingSpinner size="md" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-200 rounded-xl">
              <p className="text-sm font-semibold text-gray-600">No transactions recorded yet.</p>
              <p className="text-xs text-gray-400 mt-1">Earnings will appear here automatically upon scrap collection.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase">
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Description</th>
                    <th className="pb-3">Method</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {transactions.map((tx) => {
                    const isCredit = tx.type === 'credit'
                    return (
                      <tr key={tx._id} className="hover:bg-slate-50">
                        <td className="py-3.5 text-xs text-gray-500">{formatDate(tx.createdAt)}</td>
                        <td className="py-3.5 text-xs font-medium text-gray-800">
                          {tx.description || (isCredit ? 'Scrap Collection Payout' : 'Wallet Withdrawal')}
                        </td>
                        <td className="py-3.5 text-xs font-mono uppercase text-gray-600">
                          {tx.paymentMethod || 'UPI'}
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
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
                          className={`py-3.5 text-right font-bold text-sm ${
                            isCredit ? 'text-emerald-600' : 'text-slate-800'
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
          )}
        </div>
      </main>

      {/* Withdrawal Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900">Withdraw Scrap Earnings</h3>
            <p className="text-xs text-gray-500">
              Transfer funds to your verified payment account immediately.
            </p>

            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  max={wallet.balance}
                  required
                  placeholder={`Max ₹${wallet.balance}`}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Payment Method</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setWithdrawMethod('upi')}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      withdrawMethod === 'upi' ? 'bg-emerald-50 border-emerald-600 text-emerald-800' : 'border-gray-200'
                    }`}
                  >
                    UPI Transfer
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithdrawMethod('bank_transfer')}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      withdrawMethod === 'bank_transfer' ? 'bg-emerald-50 border-emerald-600 text-emerald-800' : 'border-gray-200'
                    }`}
                  >
                    Bank Account (IMPS)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">
                  {withdrawMethod === 'upi' ? 'UPI ID (VPA)' : 'Bank Account No. & IFSC'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={withdrawMethod === 'upi' ? 'e.g. yourname@okhdfcbank' : 'A/C: 123456789, IFSC: HDFC0001'}
                  value={withdrawDetails}
                  onChange={(e) => setWithdrawDetails(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="w-1/2 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-1/2 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  {submitting ? <LoadingSpinner size="sm" /> : 'Confirm Transfer'}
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
