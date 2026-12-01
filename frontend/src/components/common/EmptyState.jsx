import React from 'react'
import { PackageOpen } from 'lucide-react'

export default function EmptyState({ icon: Icon = PackageOpen, title = 'Nothing here', message = '', actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="bg-green-50 p-5 rounded-full mb-4">
        <Icon className="w-10 h-10 text-primary" />
      </div>
      <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
      {message && <p className="text-gray-500 text-sm max-w-sm">{message}</p>}
      {actionLabel && onAction && (
        <button onClick={onAction} className="btn-primary mt-5 text-sm">{actionLabel}</button>
      )}
    </div>
  )
}
