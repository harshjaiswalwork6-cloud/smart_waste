import React from 'react'
import { getStatusColor, getStatusLabel } from '../../utils/formatters'

export default function Badge({ status, children }) {
  const label = children || getStatusLabel(status)
  const color = getStatusColor(status)
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${color}`}>
      {label}
    </span>
  )
}
