import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { CONFIG } from '../config.js';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="font-display text-xl font-bold text-white block">
              {CONFIG.brandName}
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Dedicated 100% to in-person doorstep home tuition in {CONFIG.city}. Our verified
              tutors travel directly to your home for focused, distraction-free learning.
            </p>
            <p className="text-xs text-amber-400 font-medium">
              Home Visits Only · Same-Area Matching · No Online Classes
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/parent" className="hover:text-white transition-colors">
                  Parent Registration
                </Link>
              </li>
              <li>
                <Link to="/tutor" className="hover:text-white transition-colors">
                  Tutor Registration
                </Link>
              </li>
              <li>
                <Link to="/materials" className="hover:text-white transition-colors">
                  Study Materials Library
                </Link>
              </li>
              <li>
                <Link to="/success" className="hover:text-white transition-colors">
                  Check Registration Status
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Portal */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Policies & Portal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/refund" className="hover:text-white transition-colors">
                  Refund Policy
                </Link>
              </li>
              
               
              
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  <span>Admin Dashboard</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <a href={`tel:${CONFIG.phone}`} className="hover:text-white transition-colors">
                  {CONFIG.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <a
                  href={`mailto:${CONFIG.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {CONFIG.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{CONFIG.officeAddress}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {currentYear} {CONFIG.brandName}. All rights reserved.
          </p>
          <p>Serving families & educators across {CONFIG.city}</p>
        </div>
      </div>
    </footer>
  );
}
