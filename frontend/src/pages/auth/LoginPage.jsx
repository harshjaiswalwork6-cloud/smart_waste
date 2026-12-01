import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Leaf, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react'
import { login as loginApi } from '../../api/authApi'
import useAuth from '../../hooks/useAuth'
import useToast from '../../hooks/useToast'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await loginApi({ email, password })
      const { token, user } = res.data.data
      login(token, user)
      showToast(`Welcome back, ${user.name}!`, 'success')

      const redirectMap = {
        customer: '/dashboard',
        agent: '/agent-dashboard',
        admin: '/admin',
      }
      const dest = location.state?.from?.pathname || redirectMap[user.role] || '/dashboard'
      navigate(dest, { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="p-2.5 rounded-2xl bg-emerald-600 text-white shadow-md">
            <Leaf className="w-7 h-7" />
          </div>
          <span className="text-2xl font-extrabold text-emerald-800">SmartWaste</span>
        </Link>
        <h2 className="mt-6 text-3xl font-extrabold text-slate-800">Sign in to your account</h2>
        <p className="mt-2 text-sm text-gray-600">
          Or{' '}
          <Link to="/register" className="font-semibold text-emerald-600 hover:text-emerald-500">
            create a new account for free
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 shadow-sm border border-gray-100 rounded-2xl sm:px-10">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-red-700 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Email Address</label>
              <div className="mt-1.5 relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Password</label>
              <div className="mt-1.5 relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 transition"
            >
              {loading ? <LoadingSpinner size="sm" /> : 'Sign In'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Seed demo account hints */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider text-center mb-3">
              Quick Demo Accounts
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('customer@smartwaste.com')
                  setPassword('Customer@123')
                }}
                className="py-1.5 px-2 text-xs bg-slate-50 border border-gray-200 rounded-lg hover:bg-slate-100 font-medium text-gray-700"
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('agent@smartwaste.com')
                  setPassword('Agent@123')
                }}
                className="py-1.5 px-2 text-xs bg-slate-50 border border-gray-200 rounded-lg hover:bg-slate-100 font-medium text-gray-700"
              >
                Agent
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@smartwaste.com')
                  setPassword('Admin@123')
                }}
                className="py-1.5 px-2 text-xs bg-slate-50 border border-gray-200 rounded-lg hover:bg-slate-100 font-medium text-gray-700"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
