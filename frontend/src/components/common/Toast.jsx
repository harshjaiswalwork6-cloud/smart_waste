import React, { useEffect } from 'react'
import { CheckCircle, XCircle, Info, X } from 'lucide-react'
import useToast from '../../hooks/useToast'

const icons = {
  success: <CheckCircle className="w-5 h-5 text-green-600" />,
  error: <XCircle className="w-5 h-5 text-red-600" />,
  info: <Info className="w-5 h-5 text-blue-600" />,
}

const colors = {
  success: 'bg-green-50 border-green-200',
  error: 'bg-red-50 border-red-200',
  info: 'bg-blue-50 border-blue-200',
}

function ToastItem({ toast, onRemove }) {
  return (
    <div className={`flex items-start space-x-3 p-4 rounded-xl border shadow-lg ${colors[toast.type] || colors.info} animate-fade-in max-w-sm`}>
      <span className="flex-shrink-0 mt-0.5">{icons[toast.type]}</span>
      <p className="flex-1 text-sm font-medium text-gray-800">{toast.message}</p>
      <button onClick={() => onRemove(toast.id)} className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors">
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

export default function Toast() {
  const { toasts, removeToast } = useToast()
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col space-y-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={removeToast} />
      ))}
    </div>
  )
}
