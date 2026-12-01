import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Filter, ArrowRight, Sparkles } from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import CategoryCard from '../../components/scrap/CategoryCard'
import PriceTable from '../../components/scrap/PriceTable'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { getCategories } from '../../api/scrapApi'

export default function MarketplacePage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedFilter, setSelectedFilter] = useState('all')
  const navigate = useNavigate()

  useEffect(() => {
    getCategories()
      .then((res) => {
        if (res.data?.data?.categories) {
          setCategories(res.data.data.categories)
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }, [])

  const filteredCategories = categories.filter((cat) => {
    const matchesSearch = cat.name.toLowerCase().includes(search.toLowerCase()) ||
      (cat.description && cat.description.toLowerCase().includes(search.toLowerCase())) ||
      (cat.acceptedMaterials && cat.acceptedMaterials.some(m => m.toLowerCase().includes(search.toLowerCase())))

    if (selectedFilter === 'all') return matchesSearch
    if (selectedFilter === 'metals') {
      return matchesSearch && ['iron & steel', 'iron', 'steel', 'aluminium', 'copper', 'brass'].some(m => cat.name.toLowerCase().includes(m))
    }
    if (selectedFilter === 'paper') {
      return matchesSearch && ['paper', 'newspaper', 'cardboard'].some(m => cat.name.toLowerCase().includes(m))
    }
    if (selectedFilter === 'plastics') {
      return matchesSearch && cat.name.toLowerCase().includes('plastic')
    }
    if (selectedFilter === 'ewaste') {
      return matchesSearch && (cat.name.toLowerCase().includes('electronic') || cat.name.toLowerCase().includes('waste'))
    }
    return matchesSearch
  })

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <header className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold tracking-widest text-emerald-300 uppercase">Live Scrap Marketplace</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">Transparent Scrap Prices</h1>
            <p className="text-emerald-100 text-sm mt-2">
              Browse all 10 accepted scrap categories with guaranteed industrial rates. No middlemen, no deductions.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* Search & Filter Bar */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            <input
              type="text"
              placeholder="Search plastic, copper, newspapers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {[
              { id: 'all', label: 'All Items' },
              { id: 'metals', label: 'Metals' },
              { id: 'paper', label: 'Paper & Cardboard' },
              { id: 'plastics', label: 'Plastics' },
              { id: 'ewaste', label: 'E-Waste' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedFilter === f.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-gray-600 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Categories Grid */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
            <p className="text-gray-500 font-medium">No scrap categories match your search criteria.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {filteredCategories.map((cat) => (
              <div key={cat._id} className="relative group">
                <CategoryCard category={cat} />
                <div className="mt-2 text-center">
                  <button
                    onClick={() => navigate('/sell-scrap', { state: { preSelectedCategory: cat._id } })}
                    className="w-full py-2 bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                  >
                    Select for Selling
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Complete Price Table Section */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Complete Rate List</h2>
              <p className="text-xs text-gray-500 mt-1">
                Rates per kilogram as updated by our recycling coordination unit.
              </p>
            </div>
            <Link
              to="/sell-scrap"
              className="mt-4 sm:mt-0 inline-flex items-center gap-2 bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-emerald-700 transition"
            >
              Schedule Pickup Now
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <PriceTable categories={categories} />
        </div>
      </main>

      <Footer />
    </div>
  )
}
