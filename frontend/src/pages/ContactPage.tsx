import { useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { CONFIG } from '../config.js';
import { useToast } from '../context/ToastContext';
import { saveContactMessage } from '../utils/storage';
import { isValidEmail, isValidIndianMobile } from '../utils/validation';

export function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'Parent' | 'Tutor' | 'Other'>('Parent');
  const [area, setArea] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidIndianMobile(mobile)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (email.trim() && !isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write a short message (at least 10 characters).');
      return;
    }

    const saved = saveContactMessage({
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      role,
      area: area.trim() || CONFIG.city,
      message: message.trim(),
    });

    setError('');
    setSubmittedId(saved.id);
    setName('');
    setMobile('');
    setEmail('');
    setArea('');
    setMessage('');
    showToast('Your message has been saved. Our coordinator will reach out soon.', 'success');
  };

  return (
    <div className="bg-slate-50 py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-semibold text-indigo-600">Contact & Local Support</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
            Speak With Our {CONFIG.city} Home Tuition Coordinators
          </h1>
          <p className="text-base text-slate-600 mt-2">
            Have a question about same-area tutor availability, UTR verification, or demo classes?
            Send us a message or reach us directly on phone or WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
            {submittedId ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Message Received ({submittedId})
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Thank you for contacting {CONFIG.brandName}. Our local team in {CONFIG.city} will
                  respond to you within a few working hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedId('')}
                  className="mt-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-display text-xl font-bold text-slate-900">Send a Message</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cName" className="block text-sm font-medium text-slate-800 mb-1">
                      Full Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="cName"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="cMobile" className="block text-sm font-medium text-slate-800 mb-1">
                      Mobile Number <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="cMobile"
                      type="tel"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                      placeholder="9876543210"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="cEmail" className="block text-sm font-medium text-slate-800 mb-1">
                      Email (Optional)
                    </label>
                    <input
                      id="cEmail"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.in"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>

                  <div>
                    <label htmlFor="cRole" className="block text-sm font-medium text-slate-800 mb-1">
                      I am a
                    </label>
                    <select
                      id="cRole"
                      value={role}
                      onChange={(e) => setRole(e.target.value as 'Parent' | 'Tutor' | 'Other')}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      <option value="Parent">Parent</option>
                      <option value="Tutor">Tutor</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="cArea" className="block text-sm font-medium text-slate-800 mb-1">
                      Locality / Pincode
                    </label>
                    <input
                      id="cArea"
                      type="text"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="e.g., Indiranagar"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cMessage" className="block text-sm font-medium text-slate-800 mb-1">
                    Message <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="cMessage"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your class, subjects, locality, or question..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                {error && (
                  <p className="text-xs font-medium text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>

          {/* Contact Info + City Coverage Map Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">Direct Channels</h2>
              <div className="space-y-3 text-sm text-slate-700">
                <p className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-indigo-600 shrink-0 mt-1" />
                  <span>
                    <strong className="block text-slate-900">Phone</strong>
                    {CONFIG.phone} (Mon–Sat, 9 AM – 8 PM)
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-indigo-600 shrink-0 mt-1" />
                  <span>
                    <strong className="block text-slate-900">Email</strong>
                    {CONFIG.email}
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-indigo-600 shrink-0 mt-1" />
                  <span>
                    <strong className="block text-slate-900">Coordinator Office</strong>
                    {CONFIG.officeAddress}
                  </span>
                </p>
              </div>
              <a
                href={`https://wa.me/${CONFIG.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>

            {/* Map Coverage Card for City */}
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
              <div className="p-5 bg-gradient-to-br from-indigo-50 via-slate-50 to-emerald-50 border-b border-slate-200">
                <p className="text-xs font-semibold text-indigo-700">
                  Service Coverage Map · {CONFIG.city}
                </p>
                <h3 className="font-display text-base font-bold text-slate-900 mt-0.5">
                  Active Home-Tuition Neighbourhoods
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  All {CONFIG.city} pin-codes covered with same-area tutor matching.
                </p>
              </div>
              <div className="p-5 grid grid-cols-2 gap-2.5">
                {CONFIG.popularAreas.map((loc) => (
                  <div
                    key={loc.pincode}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <p className="font-semibold text-slate-900">{loc.name}</p>
                    <p className="font-mono text-slate-500">{loc.pincode}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
