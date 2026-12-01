import React from 'react'
import { Link } from 'react-router-dom'
import { 
  ClipboardList, Calendar, Scale, Wallet, ArrowRight, ShieldCheck, 
  Recycle, CheckCircle2, Factory, Home, Truck 
} from 'lucide-react'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'

export default function HowItWorksPage() {
  const steps = [
    {
      num: '01',
      title: 'List Your Scrap Materials',
      desc: 'Browse our 10 accepted scrap categories: plastics, newspapers, cardboard, metals (iron, copper, aluminium, brass), glass bottles, and electronic waste. Enter the approximate weights you want to sell.',
      icon: ClipboardList,
      tip: 'Our estimated value calculator gives you an instant realistic payout preview.',
    },
    {
      num: '02',
      title: 'Pick a Convenient Pickup Window',
      desc: 'Enter your doorstep address and pick a date along with your preferred time slot (morning, afternoon, or evening). A verified SmartWaste collection agent will be assigned to your route.',
      icon: Calendar,
      tip: 'Doorstep pickup is 100% free with zero transportation deductions.',
    },
    {
      num: '03',
      title: 'Certified Doorstep Digital Weighing',
      desc: 'The collection agent arrives at your doorstep with certified digital scales. Every scrap item is weighed openly in front of you. Verification photos ensure 100% transparent records.',
      icon: Scale,
      tip: 'No analog dial scales or rough estimations. Every gram is calculated accurately.',
    },
    {
      num: '04',
      title: 'Instant Direct Payout',
      desc: 'Once the final weights are logged, the final payment is transferred directly to your UPI ID, bank account, or stored in your SmartWaste wallet for instant withdrawal.',
      icon: Wallet,
      tip: 'Receive payment within 60 seconds of weighing completion.',
    },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <header className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <span className="text-xs font-bold tracking-widest text-emerald-300 uppercase">Seamless & Transparent</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-3">How SmartWaste Works</h1>
          <p className="text-emerald-100 text-base mt-3 leading-relaxed">
            Eliminating local middle-men to give households maximum earnings and verified circular recycling.
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex-1 w-full space-y-20">
        {/* Step-by-Step Timeline */}
        <div className="space-y-12">
          {steps.map((s, idx) => {
            const Icon = s.icon
            const isEven = idx % 2 === 1
            return (
              <div
                key={s.num}
                className={`flex flex-col ${
                  isEven ? 'lg:flex-row-reverse' : 'lg:flex-row'
                } items-center gap-10 bg-white p-8 rounded-3xl shadow-sm border border-gray-100`}
              >
                <div className="w-full lg:w-1/2 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold">
                    <span>STEP {s.num}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">{s.title}</h2>
                  <p className="text-gray-600 text-sm leading-relaxed">{s.desc}</p>
                  <div className="p-3 bg-slate-50 rounded-xl border border-gray-100 text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{s.tip}</span>
                  </div>
                </div>

                <div className="w-full lg:w-1/2 flex justify-center">
                  <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-gradient-to-tr from-emerald-100 to-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-inner">
                    <Icon className="w-16 h-16 sm:w-20 sm:h-20" />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* The Direct Supply Chain Explainer */}
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold tracking-widest text-emerald-400 uppercase">Circular Economy Vision</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">The Direct Recycling Business Model</h2>
            <p className="text-gray-300 text-sm mt-3">
              Traditional scrap collection loses 40-50% of scrap value through informal intermediaries. SmartWaste replaces them with a streamlined digital network.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 text-center">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <Home className="w-8 h-8 text-emerald-400 mx-auto" />
              <h3 className="font-bold text-base">1. Household</h3>
              <p className="text-xs text-gray-400">Doorstep booking via SmartWaste website. Digital scale weighing.</p>
            </div>
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <Truck className="w-8 h-8 text-emerald-400 mx-auto" />
              <h3 className="font-bold text-base">2. SmartWaste Agent</h3>
              <p className="text-xs text-gray-400">Doorstep pickup, instant payout, geo-tagged route tracking.</p>
            </div>
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <Recycle className="w-8 h-8 text-emerald-400 mx-auto" />
              <h3 className="font-bold text-base">3. Central Hub</h3>
              <p className="text-xs text-gray-400">Automated sorting, bailing, and batching according to industrial specs.</p>
            </div>
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <Factory className="w-8 h-8 text-emerald-400 mx-auto" />
              <h3 className="font-bold text-base">4. Recycling Partner</h3>
              <p className="text-xs text-gray-400">Direct bulk dispatch to verified smelters, paper mills, and polymer recyclers.</p>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center bg-emerald-50 rounded-3xl p-10 border border-emerald-100">
          <h2 className="text-2xl font-bold text-emerald-950">Ready to test SmartWaste at your home?</h2>
          <p className="text-emerald-800 text-sm mt-2">Book a scrap pickup today and see the difference.</p>
          <div className="mt-6">
            <Link
              to="/sell-scrap"
              className="inline-flex items-center gap-2 bg-emerald-700 text-white font-bold px-7 py-3 rounded-xl hover:bg-emerald-800 transition"
            >
              Get Started Now
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
