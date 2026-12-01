import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import Toast from './components/common/Toast'
import ProtectedRoute from './routes/ProtectedRoute'

// Public Pages
import HomePage from './pages/public/HomePage'
import MarketplacePage from './pages/public/MarketplacePage'
import HowItWorksPage from './pages/public/HowItWorksPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard'
import SellScrapPage from './pages/customer/SellScrapPage'
import TrackPickupPage from './pages/customer/TrackPickupPage'
import HistoryPage from './pages/customer/HistoryPage'
import WalletPage from './pages/customer/WalletPage'

// Agent Pages
import AgentDashboard from './pages/agent/AgentDashboard'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageUsersPage from './pages/admin/ManageUsersPage'
import ManageCategoriesPage from './pages/admin/ManageCategoriesPage'
import ManagePickupsPage from './pages/admin/ManagePickupsPage'
import RecyclingPartnersPage from './pages/admin/RecyclingPartnersPage'
import TransactionsPage from './pages/admin/TransactionsPage'

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Toast />
          <Routes>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Customer */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute role="customer">
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/sell-scrap"
              element={
                <ProtectedRoute role="customer">
                  <SellScrapPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/track-pickup"
              element={
                <ProtectedRoute role="customer">
                  <TrackPickupPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute role="customer">
                  <HistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wallet"
              element={
                <ProtectedRoute role="customer">
                  <WalletPage />
                </ProtectedRoute>
              }
            />

            {/* Agent */}
            <Route
              path="/agent-dashboard"
              element={
                <ProtectedRoute role="agent">
                  <AgentDashboard />
                </ProtectedRoute>
              }
            />

            {/* Admin */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute role="admin">
                  <ManageUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <ProtectedRoute role="admin">
                  <ManageCategoriesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pickups"
              element={
                <ProtectedRoute role="admin">
                  <ManagePickupsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/partners"
              element={
                <ProtectedRoute role="admin">
                  <RecyclingPartnersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/transactions"
              element={
                <ProtectedRoute role="admin">
                  <TransactionsPage />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}
