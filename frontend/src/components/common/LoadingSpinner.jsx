import React from 'react'

export default function LoadingSpinner({ size = 'md' }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-10 h-10', lg: 'w-16 h-16' }
  return (
    <div className="flex items-center justify-center p-8">
      <div className={`${sizes[size] || sizes.md} border-4 border-green-100 border-t-primary rounded-full animate-spin`}></div>
    </div>
  )
}
