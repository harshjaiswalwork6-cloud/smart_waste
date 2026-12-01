import React from 'react'
import Badge from '../common/Badge'
import { formatDate } from '../../utils/formatters'

export default function RecentActivity({ activities = [] }) {
  if (!activities || activities.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Activity</h3>
        <p className="text-sm text-gray-500">No recent activity recorded.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Activity</h3>
      <div className="divide-y divide-gray-100">
        {activities.map((item, idx) => (
          <div key={item._id || idx} className="py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800">
                {item.title || item.description || `Pickup #${(item._id || '').slice(-6)}`}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {formatDate(item.createdAt || item.date || new Date())}
              </p>
            </div>
            {item.status && <Badge status={item.status} />}
          </div>
        ))}
      </div>
    </div>
  )
}
