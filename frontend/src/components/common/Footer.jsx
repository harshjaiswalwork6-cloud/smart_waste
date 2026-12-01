import React from 'react'
import { Link } from 'react-router-dom'
import { Leaf, Mail, Phone, Twitter, Facebook, Instagram, Linkedin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-primary-dark to-primary text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center space-x-2 mb-3">
              <Leaf className="w-7 h-7 text-secondary-light" />
              <span className="text-2xl font-bold">SmartWaste</span>
            </div>
            <p className="text-green-200 text-sm">Turn Scrap Into Cash</p>
            <p className="text-green-100 text-sm mt-3 leading-relaxed">
              India's most trusted scrap collection platform connecting households with recyclers.
            </p>
            <div className="flex space-x-3 mt-5">
              <a href="#" className="text-green-200 hover:text-white transition-colors"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="text-green-200 hover:text-white transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="text-green-200 hover:text-white transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="text-green-200 hover:text-white transition-colors"><Linkedin className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-lg">Quick Links</h4>
            <ul className="space-y-2">
              {[['About', '#'], ['How It Works', '/how-it-works'], ['Categories', '/marketplace'], ['Contact', '#']].map(([label, href]) => (
                <li key={label}>
                  <Link to={href} className="text-green-200 hover:text-white text-sm transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-lg">Services</h4>
            <ul className="space-y-2">
              {['Doorstep Pickup', 'Price Calculator', 'Track Request', 'Partner Program'].map((item) => (
                <li key={item}>
                  <span className="text-green-200 text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-lg">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-center space-x-2 text-green-200 text-sm">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span>info@smartwaste.com</span>
              </li>
              <li className="flex items-center space-x-2 text-green-200 text-sm">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>+91-9876543210</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-green-700 mt-10 pt-6 text-center text-green-300 text-sm">
          © 2024 SmartWaste. All rights reserved. Made with ♻️ for a greener India.
        </div>
      </div>
    </footer>
  )
}
