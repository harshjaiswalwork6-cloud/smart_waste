import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Leaf, Menu, X, LogOut, LayoutDashboard, ChevronDown } from 'lucide-react'
import useAuth from '../../hooks/useAuth'

export default function Navbar() {
  const { isAuthenticated, role, logout, user } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const dashboardLink = {
    customer: '/dashboard',
    agent: '/agent-dashboard',
    admin: '/admin',
  }[role] || '/'

  return (
    <nav className={`sticky top-0 z-50 bg-white transition-shadow duration-200 ${scrolled ? 'shadow-md' : 'shadow-sm'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Leaf className="text-primary w-7 h-7" />
            <span className="text-xl font-bold text-primary">SmartWaste</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-600 hover:text-primary font-medium transition-colors">Home</Link>
            <Link to="/how-it-works" className="text-gray-600 hover:text-primary font-medium transition-colors">How It Works</Link>
            <Link to="/marketplace" className="text-gray-600 hover:text-primary font-medium transition-colors">Marketplace</Link>
            {!isAuthenticated && (
              <Link to="/marketplace" className="text-gray-600 hover:text-primary font-medium transition-colors">Prices</Link>
            )}
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <Link to={dashboardLink} className="flex items-center space-x-1 text-gray-600 hover:text-primary font-medium transition-colors">
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <span className="text-gray-300">|</span>
                <span className="text-sm text-gray-500">{user?.name}</span>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium transition-all duration-200"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-primary font-medium hover:underline transition-colors">Login</Link>
                <Link to="/register" className="btn-primary text-sm">Register</Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3">
          <Link to="/" className="block text-gray-700 hover:text-primary font-medium" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/how-it-works" className="block text-gray-700 hover:text-primary font-medium" onClick={() => setMenuOpen(false)}>How It Works</Link>
          <Link to="/marketplace" className="block text-gray-700 hover:text-primary font-medium" onClick={() => setMenuOpen(false)}>Marketplace</Link>
          {isAuthenticated ? (
            <>
              <Link to={dashboardLink} className="block text-gray-700 hover:text-primary font-medium" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <button onClick={() => { handleLogout(); setMenuOpen(false) }} className="w-full text-left text-red-600 font-medium">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block text-primary font-medium" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="block btn-primary text-center" onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
