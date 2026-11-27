import { CheckCircle2, Clock, Printer, X } from 'lucide-react';
import { CONFIG } from '../config.js';
import type { PaymentRecord } from '../types';
import { formatDateShort, formatINR } from '../utils/validation';

interface ReceiptModalProps {
  payment: PaymentRecord | null;
  area?: string;
  pincode?: string;
  onClose: () => void;
}

export function ReceiptModal({ payment, area, pincode, onClose }: ReceiptModalProps) {
  if (!payment) return null;

  const isPaid = payment.status === 'Paid';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        {/* Top bar */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <p className="text-xs font-mono text-slate-500">RECEIPT · {payment.id}</p>
            <h3 id="receipt-modal-title" className="font-display text-lg font-bold text-slate-900">
              {CONFIG.brandName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Receipt Body */}
        <div className="p-6 space-y-5 text-sm">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs text-slate-500">Payer Name</p>
              <p className="font-semibold text-slate-900 text-base">{payment.userName}</p>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                {payment.registrationId} · {payment.mobile}
              </p>
              {area && (
                <p className="text-xs text-slate-500 mt-0.5">
                  {area} {pincode ? `(${pincode})` : ''}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Amount</p>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {formatINR(payment.amount)}
              </p>
              <span
                className={`inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                  isPaid
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                <span>{payment.status}</span>
              </span>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs sm:text-sm">
            <div>
              <dt className="text-slate-500">Account Type</dt>
              <dd className="font-medium text-slate-900 capitalize mt-0.5">
                {payment.userType} Registration Fee
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Payment Method</dt>
              <dd className="font-medium text-slate-900 uppercase mt-0.5">
                {payment.method === 'razorpay' ? 'Online (Razorpay)' : 'Direct UPI'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Transaction Date</dt>
              <dd className="font-medium text-slate-900 tabular-nums mt-0.5">
                {formatDateShort(payment.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Reference / UTR</dt>
              <dd className="font-mono text-slate-900 mt-0.5 break-all">
                {payment.razorpayPaymentId || payment.utr || 'Pending'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Tax Breakdown</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {CONFIG.gstPercent > 0 ? `Includes ${CONFIG.gstPercent}% GST` : 'Zero GST / Inclusive'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Verified On</dt>
              <dd className="font-medium text-slate-900 tabular-nums mt-0.5">
                {payment.verifiedAt ? formatDateShort(payment.verifiedAt) : 'Awaiting confirmation'}
              </dd>
            </div>
          </dl>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600">
            One-time registration fee receipt for 100% in-person doorstep home tuition matching in{' '}
            {CONFIG.city}. Support: {CONFIG.email} · {CONFIG.phone}
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-sm font-semibold text-slate-700 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
