import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Search,
  ShieldCheck,
  BookOpen,
  MapPin,
  Lock,
  Home,
} from 'lucide-react';
import { CONFIG } from '../config.js';
import {
  getMatchForRegistration,
  getParentById,
  getTutorById,
} from '../utils/storage';
import { formatDateShort, formatINR } from '../utils/validation';

export function SuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const urlId = searchParams.get('id') || '';
  const [lookupInput, setLookupInput] = useState(urlId);

  const parent = urlId ? getParentById(urlId) : undefined;
  const tutor = urlId ? getTutorById(urlId) : undefined;
  const record = parent || tutor;

  const activeMatch = record ? getMatchForRegistration(record.id) : undefined;
  const matchedTutor =
    parent && activeMatch ? getTutorById(activeMatch.tutorId) : undefined;
  const matchedParent =
    tutor && activeMatch ? getParentById(activeMatch.parentId) : undefined;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    navigate(`/success?id=${encodeURIComponent(lookupInput.trim().toUpperCase())}`);
  };

  if (!urlId || !record) {
    return (
      <div className="min-h-screen bg-slate-50 py-14">
        <div className="max-w-xl mx-auto px-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-xs text-center">
            <Search className="w-10 h-10 text-indigo-600 mx-auto mb-3" />
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Check Registration & Match Status
            </h1>
            <p className="text-sm text-slate-600 mt-2">
              {urlId
                ? `No registration was found for ID "${urlId}". Please check your ID and try again.`
                : 'Enter your Parent or Tutor Registration ID (e.g., PAR-0001 or TUT-0001) to view status and matched contact details.'}
            </p>
            <form onSubmit={handleLookup} className="mt-6 flex gap-2">
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="PAR-0001 or TUT-0001"
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
              >
                Lookup
              </button>
            </form>
            <div className="mt-6 flex justify-center gap-4 text-sm">
              <Link to="/parent" className="text-indigo-600 font-semibold hover:underline">
                Register as Parent
              </Link>
              <Link to="/tutor" className="text-emerald-700 font-semibold hover:underline">
                Register as Tutor
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isParent = record.type === 'parent';
  const personName = isParent ? record.parentName : record.fullName;

  const whatsappMsg = encodeURIComponent(
    `Hello ${CONFIG.brandName}, my registration ID is ${record.id} (${personName}, ${record.area} - ${record.pincode}). Please share an update on home tuition matching.`
  );
  const whatsappUrl = `https://wa.me/${CONFIG.whatsapp}?text=${whatsappMsg}`;

  const nextSteps = isParent
    ? [
        {
          title: 'Registration Recorded',
          desc: `Your ID ${record.id} is saved for ${record.studentName} (${record.studentClass}, ${record.board}).`,
          done: true,
        },
        {
          title:
            record.paymentStatus === 'Paid'
              ? 'Payment Confirmed'
              : 'UPI Verification Pending',
          desc:
            record.paymentStatus === 'Paid'
              ? 'One-time registration fee received. You can unlock Study Materials immediately.'
              : `UTR ${record.utr || ''} is queued for admin confirmation.`,
          done: record.paymentStatus === 'Paid',
        },
        {
          title: 'Same-Pincode Tutor Matching',
          desc: `Our coordinator pairs verified tutors near ${record.area} (${record.pincode}).`,
          done: Boolean(activeMatch),
        },
        {
          title: 'Free In-Home Demo Class',
          desc: 'Matched tutor visits your home for a 1-hour trial class before monthly sessions begin.',
          done: activeMatch?.status === 'Demo Scheduled' || activeMatch?.status === 'Active',
        },
      ]
    : [
        {
          title: 'Tutor Profile Submitted',
          desc: `Your ID ${record.id} is registered for ${record.subjects.slice(0, 3).join(', ')}.`,
          done: true,
        },
        {
          title:
            record.paymentStatus === 'Paid'
              ? 'Payment & Document Review'
              : 'UPI Verification Pending',
          desc:
            record.paymentStatus === 'Paid'
              ? 'Registration fee received. Admin verifies your ID & references.'
              : `UTR ${record.utr || ''} is queued for admin verification.`,
          done: record.paymentStatus === 'Paid',
        },
        {
          title: 'Nearby Student Matching',
          desc: `Matched strictly with parents in ${record.pincode} / ${record.preferredAreas}.`,
          done: Boolean(activeMatch),
        },
        {
          title: 'Visit Home for Demo & Start Teaching',
          desc: 'Conduct the 1-hour home demo class and receive 100% of monthly tuition directly.',
          done: activeMatch?.status === 'Demo Scheduled' || activeMatch?.status === 'Active',
        },
      ];

  return (
    <div className="min-h-screen bg-slate-50 py-10 lg:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Confirmation Card */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  isParent ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {isParent ? 'Parent Registration Summary' : 'Tutor Registration Summary'} ·{' '}
                  {formatDateShort(record.createdAt)}
                </p>
                <h1 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                  {personName}
                </h1>
                <p className="text-sm font-mono font-semibold text-indigo-700 mt-1">
                  ID: {record.id}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${
                  record.paymentStatus === 'Paid'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {record.paymentStatus === 'Paid' ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
                <span>Payment: {record.paymentStatus}</span>
              </span>
              <span className="text-xs font-medium text-slate-600">
                Application Status: <strong className="text-slate-900">{record.status}</strong>
              </span>
            </div>
          </div>

          {/* Summary Details */}
          <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Locality & Pincode</p>
              <p className="font-medium text-slate-900 mt-0.5 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>
                  {record.area}, {record.city} – <span className="font-mono">{record.pincode}</span>
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Tuition Format</p>
              <p className="font-medium text-slate-900 mt-0.5 flex items-center gap-1.5">
                <Home className="w-4 h-4 text-slate-400" />
                <span>Home Visit Only (Same Location)</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">
                {isParent ? 'Student & Class' : 'Qualification'}
              </p>
              <p className="font-medium text-slate-900 mt-0.5">
                {isParent
                  ? `${record.studentName} · ${record.studentClass} (${record.board})`
                  : `${record.highestQualification} · ${record.specialization}`}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Registration Fee Paid</p>
              <p className="font-medium text-slate-900 mt-0.5 tabular-nums">
                {formatINR(record.feeAmount)} ({record.paymentMethod === 'razorpay' ? 'Online' : 'UPI'})
                {record.utr ? ` · UTR: ${record.utr}` : ''}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 pt-6 border-t border-slate-200 flex flex-wrap gap-3">
            <Link
              to={isParent ? '/parent-dashboard' : '/tutor-dashboard'}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors ${
                isParent
                  ? 'bg-indigo-600 hover:bg-indigo-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              <span>Open {isParent ? 'Parent' : 'Tutor'} Dashboard</span>
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Coordinator (ID: {record.id})</span>
            </a>

            <Link
              to="/materials"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-sm font-semibold transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Access Study Materials</span>
            </Link>
          </div>
        </div>

        {/* Match Contact Reveal (ONLY AFTER ADMIN MATCH) */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2.5 mb-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Same-Location Match Details
            </h2>
          </div>

          {activeMatch && (matchedTutor || matchedParent) ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-emerald-950">
                  Match Confirmed ({activeMatch.id}) · Status: {activeMatch.status}
                </p>
                <span className="text-xs font-mono text-emerald-800">
                  Pincode {activeMatch.pincode}
                </span>
              </div>

              {matchedTutor && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-emerald-950 pt-2 border-t border-emerald-200">
                  <div>
                    <p className="text-xs text-emerald-700">Matched Tutor</p>
                    <p className="font-semibold">{matchedTutor.fullName}</p>
                    <p className="text-xs">{matchedTutor.specialization}</p>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-700">Contact Details</p>
                    <p className="font-mono font-semibold">{matchedTutor.mobile}</p>
                    <p className="text-xs">{matchedTutor.email}</p>
                  </div>
                </div>
              )}

              {matchedParent && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-emerald-950 pt-2 border-t border-emerald-200">
                  <div>
                    <p className="text-xs text-emerald-700">Matched Parent & Student</p>
                    <p className="font-semibold">
                      {matchedParent.parentName} (for {matchedParent.studentName})
                    </p>
                    <p className="text-xs">
                      {matchedParent.studentClass} · {matchedParent.board}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-700">Home Visit Contact & Address</p>
                    <p className="font-mono font-semibold">{matchedParent.mobile}</p>
                    <p className="text-xs">{matchedParent.address}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-start gap-3">
              <Lock className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
              <div className="text-sm text-slate-600">
                <p className="font-semibold text-slate-800">
                  Contact details remain hidden until matched
                </p>
                <p className="mt-1">
                  To protect parent and tutor privacy, phone numbers and home addresses are unlocked
                  here only after our admin creates a verified same-area match.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Next Steps Timeline */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-5">
            {isParent ? 'Next Steps for Parents' : 'Next Steps for Tutors'}
          </h2>
          <ol className="space-y-5">
            {nextSteps.map((stepItem, i) => (
              <li key={stepItem.title} className="flex items-start gap-4">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                    stepItem.done
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600 border border-slate-300'
                  }`}
                >
                  {stepItem.done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{stepItem.title}</h3>
                  <p className="text-sm text-slate-600 mt-0.5">{stepItem.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
