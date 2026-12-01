export const formatCurrency = (amount) => {
  if (amount == null) return '₹0.00'
  return `₹${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export const formatWeight = (kg) => {
  if (kg == null) return '0 kg'
  return `${Number(kg).toFixed(1)} kg`
}

export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  })
}

export const getStatusColor = (status) => {
  const map = {
    pending: 'bg-gray-100 text-gray-700',
    confirmed: 'bg-blue-100 text-blue-700',
    assigned: 'bg-blue-100 text-blue-700',
    accepted: 'bg-indigo-100 text-indigo-700',
    on_the_way: 'bg-yellow-100 text-yellow-700',
    arrived: 'bg-orange-100 text-orange-700',
    scrap_collected: 'bg-purple-100 text-purple-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    collected: 'bg-purple-100 text-purple-700',
    active: 'bg-green-100 text-green-700',
    inactive: 'bg-red-100 text-red-700',
    credit: 'bg-green-100 text-green-700',
    debit: 'bg-red-100 text-red-700',
  }
  return map[status] || 'bg-gray-100 text-gray-700'
}

export const getStatusLabel = (status) => {
  const map = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    assigned: 'Assigned',
    accepted: 'Accepted',
    on_the_way: 'On the Way',
    arrived: 'Arrived',
    scrap_collected: 'Scrap Collected',
    completed: 'Completed',
    cancelled: 'Cancelled',
    collected: 'Collected',
    active: 'Active',
    inactive: 'Inactive',
    credit: 'Credit',
    debit: 'Debit',
  }
  return map[status] || status
}
