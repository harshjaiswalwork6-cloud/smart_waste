import React from 'react'

export default function ScrapForm({ onSubmit, loading }) {
  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Scrap Details</h3>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Weight (kg)</label>
          <input type="number" name="weight" className="input" placeholder="e.g. 5.5" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
          <select name="condition" className="input">
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="poor">Poor</option>
          </select>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Submitting...' : 'Submit'}
        </button>
      </form>
    </div>
  )
}
