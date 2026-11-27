import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, ShieldCheck, MapPin, Award, ArrowRight } from 'lucide-react';
import { CONFIG } from '../config.js';
import { formatINR } from '../utils/validation';

const ABOUT_IMG = '/src/assets/images/about_doorstep_learning_1795421169337.jpg';

export function AboutPage() {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="bg-slate-50 py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Intro Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-sm font-semibold text-indigo-600">About {CONFIG.brandName}</p>
            <h1
              className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Bringing Personal, Distraction-Free Home Tuition Back to {CONFIG.city}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Online video calls rarely hold a student’s attention or catch subtle handwriting and
              calculation mistakes. {CONFIG.brandName} was built around a clear promise:{' '}
              <strong className="text-slate-900">100% in-person home tuition only</strong>. Our
              verified local tutors travel to the student’s home so learning happens face-to-face at
              the same study table.
            </p>
            <p className="text-base text-slate-600 leading-relaxed">
              Unlike agencies that take a recurring monthly cut from tutors or inflate parent fees,
              we operate on a transparent one-time registration fee ({formatINR(CONFIG.parentFee)}{' '}
              for parents, {formatINR(CONFIG.tutorFee)} for tutors). After the free in-home demo
              class, parents pay the monthly tuition fee directly to the tutor.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/parent"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
              >
                <span>Register as Parent</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/tutor"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-sm font-semibold transition-colors"
              >
                <span>Join as a Home Tutor</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xs aspect-[4/3]">
              {!imgError ? (
                <img
                  src={ABOUT_IMG}
                  alt="Parent welcoming a verified home tutor at the apartment doorway"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-indigo-50 text-center">
                  <Home className="w-10 h-10 text-indigo-600 mb-2" />
                  <p className="font-display font-bold text-slate-900">Doorstep Learning</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-6">
            <ShieldCheck className="w-7 h-7 text-indigo-600 mb-3" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Safety & Privacy First
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Every tutor submits government ID, academic records, and two personal references.
              Home addresses are kept confidential and shared only upon confirmed matching.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6">
            <MapPin className="w-7 h-7 text-indigo-600 mb-3" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Hyper-Local Pin Matching
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              By matching parents and tutors within the same pincode or 3–6 km radius, classes
              remain punctual even during {CONFIG.city} peak traffic hours.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6">
            <Award className="w-7 h-7 text-indigo-600 mb-3" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Free Demo & Materials
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Every parent match includes a 1-hour in-home demo session plus full access to our
              curated PYQ, notes, and worksheet library.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
