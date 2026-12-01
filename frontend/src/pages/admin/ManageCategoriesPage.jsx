import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit2, Trash2, ArrowLeft, RefreshCw, Save, DollarSign } from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import useToast from '../../hooks/useToast'
import { getAllCategories, createCategory, updateCategory, deleteCategory } from '../../api/adminApi'
import { formatCurrency } from '../../utils/formatters'

export default function ManageCategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingCategory, setEditingCategory] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newCatData, setNewCatData] = useState({
    name: '',
    description: '',
    pricePerKg: '',
    acceptedMaterials: '',
    conditionRequirements: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const { showToast } = useToast()

  const fetchCats = () => {
    setLoading(true)
    getAllCategories()
      .then((res) => {
        setCategories(res.data?.data?.categories || [])
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchCats()
  }, [])

  const handleSaveEdit = async (cat) => {
    try {
      await updateCategory(cat._id, {
        pricePerKg: parseFloat(cat.pricePerKg),
        description: cat.description,
        conditionRequirements: cat.conditionRequirements,
      })
      showToast(`Updated price for ${cat.name} to ₹${cat.pricePerKg}/kg!`, 'success')
      setEditingCategory(null)
      fetchCats()
    } catch (err) {
      showToast('Failed to update price.', 'error')
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = {
        name: newCatData.name,
        description: newCatData.description,
        pricePerKg: parseFloat(newCatData.pricePerKg),
        acceptedMaterials: newCatData.acceptedMaterials.split(',').map((s) => s.trim()).filter(Boolean),
        conditionRequirements: newCatData.conditionRequirements,
      }
      await createCategory(payload)
      showToast(`Category ${newCatData.name} created successfully!`, 'success')
      setShowAddModal(false)
      setNewCatData({ name: '', description: '', pricePerKg: '', acceptedMaterials: '', conditionRequirements: '' })
      fetchCats()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create category', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to deactivate ${name}?`)) return
    try {
      await deleteCategory(id)
      showToast(`${name} deactivated successfully.`, 'success')
      fetchCats()
    } catch (err) {
      showToast('Failed to delete category', 'error')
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
            <h1 className="text-3xl font-extrabold">Scrap Categories & Dynamic Pricing</h1>
            <p className="text-emerald-100 text-xs mt-1">
              Configure scrap rates, accepted recyclable grades, and quality requirements. No hardcoding.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-xs px-4 py-2 rounded-xl transition shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
            <button
              onClick={fetchCats}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs px-3.5 py-2 rounded-xl border border-white/20 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase">
                    <th className="py-3.5 px-6">Category</th>
                    <th className="py-3.5 px-6">Price / kg (Configurable)</th>
                    <th className="py-3.5 px-6">Accepted Materials</th>
                    <th className="py-3.5 px-6">Quality Condition</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {categories.map((cat) => {
                    const isEditing = editingCategory?._id === cat._id
                    return (
                      <tr key={cat._id} className="hover:bg-slate-50">
                        <td className="py-4 px-6">
                          <p className="font-bold text-xs text-gray-900">{cat.name}</p>
                          <p className="text-[11px] text-gray-500 max-w-xs">{cat.description}</p>
                        </td>

                        <td className="py-4 px-6">
                          {isEditing ? (
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-gray-500">₹</span>
                              <input
                                type="number"
                                step="1"
                                min="0"
                                value={editingCategory.pricePerKg}
                                onChange={(e) =>
                                  setEditingCategory({ ...editingCategory, pricePerKg: e.target.value })
                                }
                                className="w-20 px-2 py-1 border border-emerald-500 rounded text-xs font-bold"
                              />
                            </div>
                          ) : (
                            <span className="text-sm font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
                              {formatCurrency(cat.pricePerKg)} / kg
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-6">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {cat.acceptedMaterials?.slice(0, 3).map((m, idx) => (
                              <span key={idx} className="bg-slate-100 text-gray-600 px-2 py-0.5 rounded text-[10px]">
                                {m}
                              </span>
                            ))}
                            {(cat.acceptedMaterials?.length || 0) > 3 && (
                              <span className="text-[10px] text-gray-400">+{cat.acceptedMaterials.length - 3} more</span>
                            )}
                          </div>
                        </td>

                        <td className="py-4 px-6 text-xs text-gray-500 max-w-xs truncate">
                          {cat.conditionRequirements || 'Standard dry recyclable condition'}
                        </td>

                        <td className="py-4 px-6 text-right">
                          {isEditing ? (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleSaveEdit(editingCategory)}
                                className="p-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition"
                                title="Save price"
                              >
                                <Save className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setEditingCategory(null)}
                                className="p-1.5 border border-gray-300 text-gray-600 rounded-lg text-xs hover:bg-slate-100 transition"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setEditingCategory({ ...cat })}
                                className="p-1.5 border border-gray-200 text-gray-600 hover:text-emerald-700 hover:border-emerald-300 rounded-lg transition"
                                title="Edit Price"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(cat._id, cat.name)}
                                className="p-1.5 border border-gray-200 text-red-500 hover:bg-red-50 rounded-lg transition"
                                title="Deactivate"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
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

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900">Add New Scrap Category</h3>

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Copper Scrap Grade A"
                  value={newCatData.name}
                  onChange={(e) => setNewCatData({ ...newCatData, name: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Price per kg (₹)</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  placeholder="e.g. 450"
                  value={newCatData.pricePerKg}
                  onChange={(e) => setNewCatData({ ...newCatData, pricePerKg: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Description</label>
                <textarea
                  rows="2"
                  placeholder="Describe category, source items..."
                  value={newCatData.description}
                  onChange={(e) => setNewCatData({ ...newCatData, description: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Accepted Materials (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Wire stripped, motors, pipes"
                  value={newCatData.acceptedMaterials}
                  onChange={(e) => setNewCatData({ ...newCatData, acceptedMaterials: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">Condition Requirements</label>
                <input
                  type="text"
                  placeholder="e.g. Must be free of insulation and paint"
                  value={newCatData.conditionRequirements}
                  onChange={(e) => setNewCatData({ ...newCatData, conditionRequirements: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-1/2 py-2 rounded-xl border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-1/2 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  {submitting ? <LoadingSpinner size="sm" /> : 'Create Category'}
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
