import React from 'react'
import { CheckCircle2, Clock, Truck, MapPin, PackageCheck, CheckCheck } from 'lucide-react'

const steps = [
  { key: 'assigned', label: 'Assigned', icon: Clock },
  { key: 'accepted', label: 'Accepted', icon: CheckCircle2 },
  { key: 'on_the_way', label: 'On The Way', icon: Truck },
  { key: 'arrived', label: 'Arrived', icon: MapPin },
  { key: 'scrap_collected', label: 'Scrap Collected', icon: PackageCheck },
  { key: 'completed', label: 'Completed', icon: CheckCheck },
]

export default function PickupStatusTracker({ currentStatus }) {
  const currentIndex = steps.findIndex((s) => s.key === currentStatus)
  const isCancelled = currentStatus === 'cancelled'

  if (isCancelled) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2">
        <span className="font-semibold">Status:</span> This collection request has been cancelled.
      </div>
    )
  }

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-6 right-6 h-1 bg-gray-200 -z-0">
          <div
            className="h-full bg-emerald-600 transition-all duration-500"
            style={{
              width: `${(Math.max(0, currentIndex) / (steps.length - 1)) * 100}%`,
            }}
          />
        </div>

        {steps.map((step, idx) => {
          const Icon = step.icon
          const isDone = idx <= currentIndex
          const isCurrent = idx === currentIndex

          return (
            <div key={step.key} className="flex flex-col items-center z-10">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  isDone
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                    : 'bg-white border-gray-300 text-gray-400'
                } ${isCurrent ? 'ring-4 ring-emerald-100 scale-110' : ''}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span
                className={`text-xs mt-2 font-medium text-center max-w-[70px] ${
                  isDone ? 'text-emerald-800' : 'text-gray-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
