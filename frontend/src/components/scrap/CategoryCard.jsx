import React from 'react'
import { Recycle, Scale, FileText, Tv, Package, Newspaper, Wrench, Cpu, Droplets, Box } from 'lucide-react'

const categoryIcons = {
  default: Recycle,
  paper: Newspaper,
  metal: Wrench,
  plastic: Droplets,
  electronics: Cpu,
  glass: Box,
  copper: Package,
  aluminium: Scale,
  steel: Wrench,
  cardboard: FileText,
  tv: Tv,
}

export default function CategoryCard({ category, onSelect, selected }) {
  const Icon = categoryIcons[category.name?.toLowerCase()] || categoryIcons.default

  return (
    <div
      onClick={() => onSelect && onSelect(category)}
      className={`card p-5 cursor-pointer transition-all duration-200 ${
        selected ? 'border-2 border-primary bg-accent shadow-md' : 'hover:border-primary/30'
      }`}
    >
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 ${selected ? 'bg-primary' : 'bg-green-100'}`}>
        <Icon className={`w-7 h-7 ${selected ? 'text-white' : 'text-primary'}`} />
      </div>
      <h3 className="font-semibold text-gray-900 mb-1">{category.name}</h3>
      <p className="text-xs text-gray-500 mb-3 line-clamp-2">{category.description || 'Recyclable material'}</p>
      <div className="flex items-center justify-between">
        <span className="text-primary font-bold text-lg">₹{category.pricePerKg}<span className="text-xs font-normal text-gray-500">/kg</span></span>
        {selected && <span className="text-xs bg-primary text-white px-2 py-0.5 rounded-full">Selected</span>}
      </div>
    </div>
  )
}
