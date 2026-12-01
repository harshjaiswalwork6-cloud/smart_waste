
import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Recycle, Calendar, Clock, MapPin, Upload, CheckCircle2,
  AlertCircle, ArrowRight, ArrowLeft, Trash2, ShieldCheck, DollarSign
} from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import useToast from '../../hooks/useToast'
import { getCategories, createListing } from '../../api/scrapApi'
import { formatCurrency } from '../../utils/formatters'

export default function SellScrapPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [step, setStep] = useState(1)

  // Selected items: [{ categoryId, estimatedWeight, condition }]
  const [selectedItems, setSelectedItems] = useState([])

  // Pickup Details
  const [pickupDetails, setPickupDetails] = useState({
    street: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
    preferredDate: '',
    preferredTimeSlot: 'morning',
    additionalNotes: ''
  })

  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    getCategories()
      .then((res) => {
        const cats = res.data?.data?.categories || []
        setCategories(cats)

        // Check if preselected from marketplace
        if (location.state?.preSelectedCategory && cats.length > 0) {
          const pre = cats.find((c) => c._id === location.state.preSelectedCategory)
          if (pre) {
            setSelectedItems([
              {
                categoryId: pre._id,
                estimatedWeight: 5,
                condition: 'good'
              }
            ])
            setStep(2)
          }
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }, [location.state])

  // Condition-based price multipliers
  const conditionMultiplier = {
    good: 1,
    fair: 0.8,
    poor: 0.6
  }

  // Calculate total estimated weight
  const totalEstimatedWeight = selectedItems.reduce(
    (acc, item) => acc + (parseFloat(item.estimatedWeight) || 0),
    0
  )

  // Calculate total estimated value based on weight, category price and condition
  const totalEstimatedValue = selectedItems.reduce((acc, item) => {
    const cat = categories.find((c) => c._id === item.categoryId)
    const price = cat?.pricePerKg || 0
    const weight = parseFloat(item.estimatedWeight) || 0
    const multiplier = conditionMultiplier[item.condition] ?? 1

    return acc + weight * price * multiplier
  }, 0)

  const toggleCategory = (catId) => {
    const exists = selectedItems.find((i) => i.categoryId === catId)

    if (exists) {
      setSelectedItems(selectedItems.filter((i) => i.categoryId !== catId))
    } else {
      setSelectedItems([
        ...selectedItems,
        {
          categoryId: catId,
          estimatedWeight: 5,
          condition: 'good'
        }
      ])
    }
  }

  const updateItem = (catId, field, value) => {
    setSelectedItems(
      selectedItems.map((item) =>
        item.categoryId === catId
          ? { ...item, [field]: value }
          : item
      )
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (selectedItems.length === 0) {
      showToast('Please select at least one scrap item.', 'error')
      return
    }

    setSubmitting(true)

    try {
      const payload = {
        items: selectedItems.map((i) => ({
          category: i.categoryId,
          estimatedWeight: parseFloat(i.estimatedWeight),
          condition: i.condition
        })),
        pickupAddress: {
          street: pickupDetails.street,
          city: pickupDetails.city,
          state: pickupDetails.state,
          pincode: pickupDetails.pincode,
          landmark: pickupDetails.landmark
        },
        preferredDate: pickupDetails.preferredDate,
        preferredTimeSlot: pickupDetails.preferredTimeSlot,
        additionalNotes: pickupDetails.additionalNotes
      }

      await createListing(payload)
      showToast('Pickup request scheduled successfully!', 'success')
      navigate('/track-pickup')
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to submit scrap listing.',
        'error'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <header className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl font-extrabold">Schedule Scrap Pickup</h1>
          <p className="text-emerald-100 text-sm mt-2">
            Select recyclable materials, estimate quantity, and get fair instant digital payment at your doorstep.
          </p>

          {/* Stepper Header */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <div className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl ${step === 1 ? 'bg-emerald-500 text-white' : 'bg-white/10 text-emerald-200'}`}>
              <span>1</span> Select Materials
            </div>
            <div className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl ${step === 2 ? 'bg-emerald-500 text-white' : 'bg-white/10 text-emerald-200'}`}>
              <span>2</span> Weights & Address
            </div>
            <div className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl ${step === 3 ? 'bg-emerald-500 text-white' : 'bg-white/10 text-emerald-200'}`}>
              <span>3</span> Review & Confirm
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">

        {/* Step 1: Select Materials */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                Step 1: Choose Your Scrap Categories
              </h2>
              <p className="text-xs text-gray-500 mb-6">
                Click to select all recyclable items you wish to sell.
              </p>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((cat) => {
                  const isSelected = selectedItems.some(
                    (i) => i.categoryId === cat._id
                  )

                  return (
                    <div
                      key={cat._id}
                      onClick={() => toggleCategory(cat._id)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/60 shadow-sm'
                          : 'border-gray-200 hover:border-emerald-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-gray-900">
                          {cat.name}
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        )}
                      </div>

                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {cat.description}
                      </p>

                      <div className="mt-3 text-xs font-bold text-emerald-700 bg-white px-2 py-1 rounded-md inline-block border border-gray-100">
                        {formatCurrency(cat.pricePerKg)} / kg
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
              <span className="text-sm font-medium text-gray-600">
                Selected: <strong className="text-emerald-700">{selectedItems.length}</strong> categories
              </span>

              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl disabled:opacity-40 transition"
              >
                Proceed to Details <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Weights, Quantities & Address */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
              <h2 className="text-xl font-bold text-gray-900">
                Step 2: Enter Quantities & Conditions
              </h2>

              <div className="space-y-4">
                {selectedItems.map((item) => {
                  const cat = categories.find(
                    (c) => c._id === item.categoryId
                  )

                  return (
                    <div
                      key={item.categoryId}
                      className="p-4 rounded-xl border border-gray-200 bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div>
                        <span className="font-bold text-sm text-gray-900">
                          {cat?.name}
                        </span>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Rate: {formatCurrency(cat?.pricePerKg || 0)} / kg
                        </p>
                      </div>

                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase">
                            Est. Weight (kg)
                          </label>
                          <input
                            type="number"
                            min="0.5"
                            step="0.5"
                            value={item.estimatedWeight}
                            onChange={(e) =>
                              updateItem(
                                item.categoryId,
                                'estimatedWeight',
                                e.target.value
                              )
                            }
                            className="w-24 px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase">
                            Condition
                          </label>
                          <select
                            value={item.condition}
                            onChange={(e) =>
                              updateItem(
                                item.categoryId,
                                'condition',
                                e.target.value
                              )
                            }
                            className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs bg-white"
                          >
                            <option value="good">Good (Clean)</option>
                            <option value="fair">Fair (Mixed)</option>
                            <option value="poor">Poor (Soiled)</option>
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleCategory(item.categoryId)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition mt-3"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Live Calculator Card */}
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-6 h-6 text-emerald-700" />
                  <div>
                    <p className="text-xs text-emerald-800 font-semibold uppercase">
                      Estimated Payout Value
                    </p>
                    <p className="text-2xl font-extrabold text-emerald-900">
                      {formatCurrency(totalEstimatedValue)}
                    </p>
                  </div>
                </div>

                <div className="text-xs text-emerald-800 max-w-xs text-right">
                  Est. Total Weight: <strong>{totalEstimatedWeight.toFixed(1)} kg</strong>. Final payout will be calculated using exact digital scale weight at collection.
                </div>
              </div>
            </div>

            {/* Address & Slot */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
              <h2 className="text-xl font-bold text-gray-900">
                Doorstep Pickup Schedule
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    Street Address
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="House/Flat No., Street, Building"
                    value={pickupDetails.street}
                    onChange={(e) =>
                      setPickupDetails({ ...pickupDetails, street: e.target.value })
                    }
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    Landmark
                  </label>
                  <input
                    type="text"
                    placeholder="Near City Park, Metro Station"
                    value={pickupDetails.landmark}
                    onChange={(e) =>
                      setPickupDetails({ ...pickupDetails, landmark: e.target.value })
                    }
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bangalore"
                    value={pickupDetails.city}
                    onChange={(e) =>
                      setPickupDetails({ ...pickupDetails, city: e.target.value })
                    }
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    Pincode
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="560001"
                    value={pickupDetails.pincode}
                    onChange={(e) =>
                      setPickupDetails({ ...pickupDetails, pincode: e.target.value })
                    }
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    Preferred Pickup Date
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={pickupDetails.preferredDate}
                    onChange={(e) =>
                      setPickupDetails({ ...pickupDetails, preferredDate: e.target.value })
                    }
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    Preferred Time Slot
                  </label>
                  <select
                    value={pickupDetails.preferredTimeSlot}
                    onChange={(e) =>
                      setPickupDetails({
                        ...pickupDetails,
                        preferredTimeSlot: e.target.value
                      })
                    }
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-sm bg-white"
                  >
                    <option value="morning">Morning (9:00 AM - 12:00 PM)</option>
                    <option value="afternoon">Afternoon (12:00 PM - 4:00 PM)</option>
                    <option value="evening">Evening (4:00 PM - 7:00 PM)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase">
                  Additional Instructions for Agent
                </label>
                <textarea
                  rows="2"
                  placeholder="Gate code, specific parking area, or scrap storage location..."
                  value={pickupDetails.additionalNotes}
                  onChange={(e) =>
                    setPickupDetails({
                      ...pickupDetails,
                      additionalNotes: e.target.value
                    })
                  }
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Materials
              </button>

              <button
                type="button"
                disabled={!pickupDetails.street || !pickupDetails.city || !pickupDetails.preferredDate}
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl disabled:opacity-40 transition"
              >
                Review Summary <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Review & Confirm */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
              <h2 className="text-xl font-bold text-gray-900">
                Step 3: Review & Schedule
              </h2>

              <div className="border border-gray-100 rounded-xl divide-y divide-gray-100">
                <div className="p-4 bg-slate-50 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase">
                    Pickup Location
                  </span>
                  <span className="text-xs font-semibold text-gray-800">
                    {pickupDetails.street}, {pickupDetails.city} - {pickupDetails.pincode}
                  </span>
                </div>

                <div className="p-4 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase">
                    Pickup Slot
                  </span>
                  <span className="text-xs font-semibold text-gray-800">
                    {pickupDetails.preferredDate} ({pickupDetails.preferredTimeSlot.toUpperCase()})
                  </span>
                </div>

                <div className="p-4 bg-slate-50 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase">
                    Total Items
                  </span>
                  <span className="text-xs font-semibold text-gray-800">
                    {selectedItems.length} categories ({totalEstimatedWeight.toFixed(1)} kg total est.)
                  </span>
                </div>

                <div className="p-4 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase">
                    Estimated Total Payout
                  </span>
                  <span className="text-base font-extrabold text-emerald-700">
                    {formatCurrency(totalEstimatedValue)}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 space-y-1">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Fair Pricing & Zero Middlemen Guarantee</span>
                </div>
                <p>
                  Our agent will arrive at your door with calibrated digital weighing scales. The final payable amount will be calculated automatically based on the verified weight.
                </p>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-4 h-4" /> Edit Details
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3 rounded-xl disabled:opacity-50 transition shadow-md"
              >
                {submitting ? <LoadingSpinner size="sm" /> : 'Confirm & Schedule Doorstep Pickup'}
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
