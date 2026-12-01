import React from 'react'
import LoadingSpinner from '../common/LoadingSpinner'

export default function PriceTable({ categories, loading }) {
  if (loading) return <LoadingSpinner />
  return (
    <div className="card overflow-hidden">
      <div className="bg-primary px-6 py-4">
        <h3 className="text-white font-semibold text-lg">Current Scrap Prices</h3>
        <p className="text-green-200 text-sm">Prices updated daily</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-green-50 text-left">
              <th className="px-6 py-3 font-semibold text-gray-700">#</th>
              <th className="px-6 py-3 font-semibold text-gray-700">Category</th>
              <th className="px-6 py-3 font-semibold text-gray-700">Description</th>
              <th className="px-6 py-3 font-semibold text-gray-700 text-right">Price / kg</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat, idx) => (
              <tr key={cat._id} className={`border-t border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-green-50/40 transition-colors`}>
                <td className="px-6 py-3 text-gray-500">{idx + 1}</td>
                <td className="px-6 py-3 font-semibold text-gray-800">{cat.name}</td>
                <td className="px-6 py-3 text-gray-500 max-w-xs truncate">{cat.description}</td>
                <td className="px-6 py-3 text-right font-bold text-primary text-base">₹{cat.pricePerKg}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {categories.length === 0 && (
          <div className="text-center py-8 text-gray-400">No categories available</div>
        )}
      </div>
    </div>
  )
}
