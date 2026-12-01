import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  ArrowRight, CheckCircle2, DollarSign, Truck, ShieldCheck, 
  Recycle, TreePine, Droplets, Wind, Sparkles, ChevronDown, ChevronUp, Star
} from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import CategoryCard from '../../components/scrap/CategoryCard'
import { getCategories } from '../../api/scrapApi'
import { formatCurrency } from '../../utils/formatters'

export default function HomePage() {
  const [categories, setCategories] = useState([])
  const [openFaq, setOpenFaq] = useState(null)

  useEffect(() => {
    getCategories()
      .then((res) => {
        if (res.data?.data?.categories) {
          setCategories(res.data.data.categories)
        }
      })
      .catch((err) => {
        console.error('Failed to load categories', err)
      })
  }, [])

  const faqs = [
    {
      q: 'How does SmartWaste doorstep collection work?',
      a: 'Simply choose your scrap categories and estimated weight, pick a date and time slot, and our certified agent will visit your home with digital weighing scales. After verification, you receive instant payment.',
    },
    {
      q: 'How are scrap prices determined?',
      a: 'Our scrap prices are updated dynamically based on real industrial recycling market values, ensuring households receive 20-30% higher returns by cutting out local middle-men.',
    },
    {
      q: 'Is doorstep pickup free?',
      a: 'Yes, our pickup service is 100% free with no hidden convenience fees or transport charges.',
    },
    {
      q: 'How do I receive my payment?',
      a: 'Once the agent weighs your scrap on digital scales, you can instantly withdraw money directly to your UPI ID or bank account, or keep it in your SmartWaste wallet.',
    },
    {
      q: 'Where does the scrap go after collection?',
      a: 'All scrap is aggregated in regional sorting hubs and dispatched directly to verified recycling plants and sustainable manufacturing partners.',
    },
  ]

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Homeowner, Bangalore',
      comment: 'SmartWaste made clearing out our old newspapers and appliances so effortless. Agent arrived on time, weighed digitally, and UPI payment was in my account in seconds!',
      rating: 5,
    },
    {
      name: 'Rajesh Verma',
      role: 'Apartment Secretary, Pune',
      comment: 'We scheduled a community scrap drive with SmartWaste. Over 800 kg of recyclables were collected cleanly with zero hassle. Highly recommended for societies!',
      rating: 5,
    },
    {
      name: 'Ananya Deshmukh',
      role: 'Eco-Enthusiast, Mumbai',
      comment: 'Finally a transparent platform! No guessing rates or haggling with local kabadiwalas. Transparent rates and verified environmental impact.',
      rating: 5,
    },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-700 to-green-900 text-white py-20 lg:py-28">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-sm font-medium">
                <Sparkles className="w-4 h-4 text-emerald-300" />
                Direct Household to Recycling Marketplace
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Turn Your Household <span className="text-emerald-300">Scrap Into Cash.</span>
              </h1>
              <p className="text-lg sm:text-xl text-emerald-100 max-w-2xl font-normal leading-relaxed">
                Sell your recyclable waste directly from home. We collect, weigh with certified digital scales, and pay you instantly — making recycling simple, transparent, and rewarding.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <Link
                  to="/sell-scrap"
                  className="inline-flex items-center gap-2 bg-emerald-400 text-emerald-950 font-bold px-7 py-3.5 rounded-xl shadow-lg hover:bg-emerald-300 transition-all duration-200 hover:scale-105"
                >
                  Sell Scrap Now
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-7 py-3.5 rounded-xl border border-white/20 transition-all duration-200"
                >
                  Explore Scrap Prices
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-emerald-600/50">
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-white">10,000+</p>
                  <p className="text-xs sm:text-sm text-emerald-200 mt-1">Happy Households</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-white">500+ Tons</p>
                  <p className="text-xs sm:text-sm text-emerald-200 mt-1">Waste Recycled</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-white">₹50L+</p>
                  <p className="text-xs sm:text-sm text-emerald-200 mt-1">Cash Paid Directly</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-white/20 shadow-2xl text-white space-y-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-emerald-500 rounded-2xl">
                    <Recycle className="w-8 h-8 text-white animate-spin-slow" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Direct Supply Chain</h3>
                    <p className="text-sm text-emerald-200">Zero Unnecessary Intermediaries</p>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-900/40 border border-emerald-500/20">
                    <span>Household Scrap</span>
                    <span className="text-emerald-300 font-bold">You</span>
                  </div>
                  <div className="text-center text-xs text-emerald-300">↓ SmartWaste Doorstep Pickup</div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-900/40 border border-emerald-500/20">
                    <span>Regional Sorting Hub</span>
                    <span className="text-emerald-300 font-bold">Automated</span>
                  </div>
                  <div className="text-center text-xs text-emerald-300">↓ Direct Dispatch</div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-900/40 border border-emerald-500/20">
                    <span>Verified Recycling Company</span>
                    <span className="text-emerald-300 font-bold">100% Circular</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-emerald-500/20 text-xs text-center text-emerald-200">
                  🌱 Every pickup is digitally audited and guaranteed circular recycling.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold tracking-widest text-emerald-600 uppercase">Simple 4-Step Process</h2>
            <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-800">
              How SmartWaste Works
            </p>
            <p className="mt-4 text-base text-gray-600">
              Transforming your home recyclables into direct digital payment has never been easier.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                title: 'List Your Scrap',
                desc: 'Select categories such as plastics, paper, metals, or e-waste and enter estimated weights.',
                icon: Recycle,
              },
              {
                step: '02',
                title: 'Schedule Pickup',
                desc: 'Select your preferred date and convenient time slot. Our verified agent confirms the appointment.',
                icon: Truck,
              },
              {
                step: '03',
                title: 'Doorstep Weighing',
                desc: 'Collection agent arrives with calibrated digital scales and verifies scrap quality at your doorstep.',
                icon: ShieldCheck,
              },
              {
                step: '04',
                title: 'Instant Payment',
                desc: 'Receive transparent payment directly to UPI or bank account right after weighing.',
                icon: DollarSign,
              },
            ].map((s) => {
              const Icon = s.icon
              return (
                <div key={s.step} className="relative bg-slate-50 rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-all duration-200 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-3xl font-extrabold text-emerald-200">{s.step}</span>
                      <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{s.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured Scrap Categories & Live Prices */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <h2 className="text-xs font-bold tracking-widest text-emerald-600 uppercase">Live Marketplace Rates</h2>
              <p className="mt-2 text-3xl font-extrabold text-slate-800">Popular Scrap Categories</p>
              <p className="mt-2 text-sm text-gray-600">Updated daily according to circular industrial rates.</p>
            </div>
            <Link
              to="/marketplace"
              className="mt-4 md:mt-0 inline-flex items-center gap-1.5 text-emerald-700 font-semibold hover:text-emerald-800"
            >
              View all 10 categories
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.slice(0, 8).map((cat) => (
              <CategoryCard key={cat._id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold tracking-widest text-emerald-600 uppercase">Why Choose SmartWaste</h2>
            <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-800">
              Modern Scrap Selling Reimagined
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl border border-gray-100 bg-slate-50 hover:bg-emerald-50/50 hover:border-emerald-200 transition-all">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-6">
                <DollarSign className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Highest Fair Market Prices</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                By bypassing local middlemen, brokers, and informal scrap dealers, we pass industrial bulk prices directly to households.
              </p>
            </div>

            <div className="p-8 rounded-2xl border border-gray-100 bg-slate-50 hover:bg-emerald-50/50 hover:border-emerald-200 transition-all">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Certified Accurate Weights</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                No rigged analog scales or inaccurate estimates. Our collection agents carry ISO-certified digital weighing scales with real-time verification photos.
              </p>
            </div>

            <div className="p-8 rounded-2xl border border-gray-100 bg-slate-50 hover:bg-emerald-50/50 hover:border-emerald-200 transition-all">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-6">
                <TreePine className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">100% Circular Impact</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Track your personal environmental footprint: CO2 emissions avoided, trees saved, and water conserved with every kilogram sold.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Environmental Impact Counter */}
      <section className="py-16 bg-gradient-to-r from-emerald-900 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold">Our Real-World Environmental Impact</h2>
            <p className="text-emerald-200 text-sm mt-2">Together with our household network, we keep landfills empty.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <Wind className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
              <p className="text-3xl sm:text-4xl font-extrabold text-white">1,240 Tons</p>
              <p className="text-xs sm:text-sm text-emerald-200 mt-1">CO2 Emissions Saved</p>
            </div>
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <TreePine className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
              <p className="text-3xl sm:text-4xl font-extrabold text-white">8,500+</p>
              <p className="text-xs sm:text-sm text-emerald-200 mt-1">Trees Preserved</p>
            </div>
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <Droplets className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
              <p className="text-3xl sm:text-4xl font-extrabold text-white">2.5M L</p>
              <p className="text-xs sm:text-sm text-emerald-200 mt-1">Water Conserved</p>
            </div>
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <Recycle className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
              <p className="text-3xl sm:text-4xl font-extrabold text-white">98.4%</p>
              <p className="text-xs sm:text-sm text-emerald-200 mt-1">Direct Landfill Diversion</p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold tracking-widest text-emerald-600 uppercase">Customer Stories</h2>
            <p className="mt-2 text-3xl font-extrabold text-slate-800">Trusted by Thousands of Households</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-400 mb-4">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-700 italic leading-relaxed">"{t.comment}"</p>
                </div>
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <p className="font-bold text-gray-900 text-sm">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-xs font-bold tracking-widest text-emerald-600 uppercase">Got Questions?</h2>
            <p className="mt-2 text-3xl font-extrabold text-slate-800">Frequently Asked Questions</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={idx}
                  className="border border-gray-200 rounded-xl overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between p-5 text-left font-semibold text-gray-800 hover:bg-slate-50"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 bg-emerald-700 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Ready to turn household clutter into instant cash?</h2>
          <p className="text-emerald-100 text-base max-w-xl mx-auto">
            Book your free doorstep collection in less than 2 minutes. Transparent rates and instant UPI payments guaranteed.
          </p>
          <div className="pt-2">
            <Link
              to="/sell-scrap"
              className="inline-flex items-center gap-2 bg-white text-emerald-900 font-bold px-8 py-3.5 rounded-xl shadow-lg hover:bg-emerald-50 transition-all duration-200 hover:scale-105"
            >
              Book Doorstep Pickup Now
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
