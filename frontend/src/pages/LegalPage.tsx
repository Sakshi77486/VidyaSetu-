import { Link } from 'react-router-dom';
import { CONFIG } from '../config.js';
import { formatINR } from '../utils/validation';

interface LegalPageProps {
  mode: 'terms' | 'privacy' | 'refund';
}

export function LegalPage({ mode }: LegalPageProps) {
  return (
    <div className="bg-slate-50 py-12 lg:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
          {mode === 'terms' && (
            <>
              <div>
                <p className="text-xs font-semibold text-indigo-600">{CONFIG.brandName}</p>
                <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
                  Terms & Conditions
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Applicable to Parents and Home Tutors in {CONFIG.city}
                </p>
              </div>
              <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                <section>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                    1. Home Visits Only (In-Person Model)
                  </h2>
                  <p>
                    {CONFIG.brandName} operates strictly as an in-person home tuition matchmaking
                    platform. Registered tutors travel physically to the parent’s residential
                    address for all demo and regular classes. Online or remote classes are not
                    offered through this service.
                  </p>
                </section>
                <section>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                    2. One-Time Registration Fee
                  </h2>
                  <p>
                    Parents pay a one-time registration fee of {formatINR(CONFIG.parentFee)} and
                    tutors pay a one-time registration fee of {formatINR(CONFIG.tutorFee)}. This
                    fee covers profile verification, locality matching, a free 1-hour home demo
                    arrangement, and access to the Study Materials library.
                  </p>
                </section>
                <section>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                    3. Monthly Tuition Fees & Direct Payment
                  </h2>
                  <p>
                    After a successful home demo class, monthly tuition fees and class schedules
                    are agreed between the parent and the tutor and paid directly by the parent to
                    the tutor. {CONFIG.brandName} takes zero commission from monthly tuition fees.
                  </p>
                </section>
                <section>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                    4. Safe Conduct & Non-Circumvention
                  </h2>
                  <p>
                    Parents agree to provide a safe, well-lit, respectful study environment at
                    home. Tutors agree to punctuality, respectful conduct, verified identity
                    compliance, and not bypassing platform guidelines for matched introductions
                    during the initial 6 months.
                  </p>
                </section>
              </div>
            </>
          )}

          {mode === 'privacy' && (
            <>
              <div>
                <p className="text-xs font-semibold text-indigo-600">{CONFIG.brandName}</p>
                <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
                  Privacy Policy
                </h1>
                <p className="text-xs text-slate-500 mt-1">Data protection for families and tutors</p>
              </div>
              <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                <section>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                    1. Information We Collect
                  </h2>
                  <p>
                    We collect parent contact details, residential locality, pincode, and student
                    academic requirements; and tutor contact details, qualifications, travel
                    preferences, references, and masked government ID numbers strictly for
                    same-area home tuition matching.
                  </p>
                </section>
                <section>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                    2. Confidentiality of Home Addresses & Phone Numbers
                  </h2>
                  <p>
                    Home addresses and mobile numbers are never published publicly. Contact details
                    of a parent and tutor are shared with each other only after an administrator
                    creates a verified same-location match.
                  </p>
                </section>
                <section>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                    3. Government ID Masking
                  </h2>
                  <p>
                    Tutor government ID numbers are masked automatically (showing only the last 4
                    characters) across operational screens to minimize exposure.
                  </p>
                </section>
                <section>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                    4. Contact for Data Requests
                  </h2>
                  <p>
                    To update or remove your registration record, write to{' '}
                    <a href={`mailto:${CONFIG.email}`} className="text-indigo-600 underline">
                      {CONFIG.email}
                    </a>
                    .
                  </p>
                </section>
              </div>
            </>
          )}

          {mode === 'refund' && (
            <>
              <div>
                <p className="text-xs font-semibold text-indigo-600">{CONFIG.brandName}</p>
                <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
                  Refund Policy
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Fair, transparent policy for one-time registration fees
                </p>
              </div>
              <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                <section>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                    1. Non-Refundable Once Matching Begins
                  </h2>
                  <p>
                    The one-time registration fee ({formatINR(CONFIG.parentFee)} for parents,{' '}
                    {formatINR(CONFIG.tutorFee)} for tutors) covers verification, coordinator
                    effort, and study material access. Once matching begins and a match is
                    proposed or contact details are shared, the registration fee is non-refundable.
                  </p>
                </section>
                <section>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                    2. 48-Hour No-Match Full Refund Guarantee
                  </h2>
                  <p>
                    If {CONFIG.brandName} is unable to propose any verified match in your pincode
                    or preferred locality within <strong>48 hours</strong> of payment verification,
                    you may request a 100% refund of your registration fee.
                  </p>
                </section>
                <section>
                  <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                    3. How to Request an Eligible Refund
                  </h2>
                  <p>
                    Send your Registration ID (e.g., <code className="font-mono">PAR-0001</code>)
                    via WhatsApp ({CONFIG.phone}) or email ({CONFIG.email}) after 48 hours if no
                    match has been created. Approved refunds are processed back to the original
                    payment mode within 5–7 business days.
                  </p>
                </section>
              </div>
            </>
          )}

          <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs font-semibold text-indigo-600">
            <Link to="/terms" className="hover:underline">
              Terms & Conditions
            </Link>
            <Link to="/privacy" className="hover:underline">
              Privacy Policy
            </Link>
            <Link to="/refund" className="hover:underline">
              Refund Policy
            </Link>
            <Link to="/" className="hover:underline ml-auto text-slate-600">
              Back to Home →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
