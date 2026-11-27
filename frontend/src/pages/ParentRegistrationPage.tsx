import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Home,
  Loader2,
  ShieldCheck,
  Trash2,
  CreditCard,
  QrCode,
  AlertCircle,
} from 'lucide-react';
import { CONFIG } from '../config.js';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { UpiQrCode } from '../components/UpiQrCode';
import {
  clearDraft,
  findExistingMobile,
  generateNextParentId,
  generateNextPaymentId,
  loadDraft,
  saveDraft,
  saveParent,
  savePayment,
} from '../utils/storage';
import { isRazorpayDemoMode, processRazorpayPayment } from '../utils/razorpay';
import {
  formatINR,
  isValidEmail,
  isValidIndianMobile,
  isValidPincode,
} from '../utils/validation';
import type { ParentRecord, PaymentMethod } from '../types';

const STEPS = [
  'Parent Details',
  'Student Details',
  'Tuition Requirements',
  'Agreement & Payment',
];

interface ParentFormState {
  parentName: string;
  mobile: string;
  email: string;
  city: string;
  area: string;
  pincode: string;
  address: string;
  landmark: string;
  studentName: string;
  studentAge: string;
  studentClass: string;
  board: string;
  schoolName: string;
  subjects: string[];
  batchSize: number;
  specialNeeds: string;
  preferredTutorGender: 'Any' | 'Male' | 'Female';
  preferredDays: string[];
  preferredTimeSlot: string;
  sessionsPerWeek: number;
  preferredStartDate: string;
  budgetRange: string;
  additionalNotes: string;
  agreeTerms: boolean;
  agreePrivacy: boolean;
  agreeHomeEnvironment: boolean;
  agreeRefund: boolean;
  agreeTruth: boolean;
  paymentMethod: PaymentMethod;
  utr: string;
}

const INITIAL_FORM: ParentFormState = {
  parentName: '',
  mobile: '',
  email: '',
  city: CONFIG.city,
  area: '',
  pincode: '',
  address: '',
  landmark: '',
  studentName: '',
  studentAge: '',
  studentClass: '',
  board: '',
  schoolName: '',
  subjects: [],
  batchSize: 1,
  specialNeeds: '',
  preferredTutorGender: 'Any',
  preferredDays: ['Mon', 'Wed', 'Fri'],
  preferredTimeSlot: CONFIG.timeSlots[2],
  sessionsPerWeek: 4,
  preferredStartDate: '',
  budgetRange: CONFIG.budgetRanges[1],
  additionalNotes: '',
  agreeTerms: false,
  agreePrivacy: false,
  agreeHomeEnvironment: false,
  agreeRefund: false,
  agreeTruth: false,
  paymentMethod: 'razorpay',
  utr: '',
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 text-xs font-medium text-rose-600 flex items-center gap-1" role="alert">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export function ParentRegistrationPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, isAuthenticated, updateProfile } = useAuth();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ParentFormState>(() => {
    const draft = loadDraft<Partial<ParentFormState>>('parent');
    return draft ? { ...INITIAL_FORM, ...draft } : INITIAL_FORM;
  });
  const [hasDraft, setHasDraft] = useState<boolean>(() => Boolean(loadDraft('parent')));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user && user.role === 'parent') {
      setForm((prev) => ({
        ...prev,
        parentName: prev.parentName || user.name,
        email: prev.email || user.email,
        mobile: prev.mobile || user.mobile,
      }));
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    saveDraft('parent', form);
  }, [form]);

  const updateField = <K extends keyof ParentFormState>(key: K, value: ParentFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleArrayItem = (key: 'subjects' | 'preferredDays', item: string) => {
    setForm((prev) => {
      const exists = prev[key].includes(item);
      const updated = exists ? prev[key].filter((i) => i !== item) : [...prev[key], item];
      return { ...prev, [key]: updated };
    });
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 0) {
      if (!form.parentName.trim()) nextErrors.parentName = 'Parent full name is required.';
      if (!isValidIndianMobile(form.mobile)) {
        nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
      } else {
        const existing = findExistingMobile(form.mobile);
        if (existing) {
          nextErrors.mobile = `This mobile number is already registered (${existing.id}). Please use a different number or check status.`;
        }
      }
      if (!isValidEmail(form.email)) nextErrors.email = 'Enter a valid email address.';
      if (!form.city.trim()) nextErrors.city = 'City is required.';
      if (!form.area.trim()) nextErrors.area = 'Area / locality is required.';
      if (!isValidPincode(form.pincode)) nextErrors.pincode = 'Enter a valid 6-digit pincode.';
      if (form.address.trim().length < 8)
        nextErrors.address = 'Please enter your complete home address.';
    }

    if (targetStep === 1) {
      if (!form.studentName.trim()) nextErrors.studentName = 'Student full name is required.';
      if (!form.studentAge.trim() || Number(form.studentAge) < 3 || Number(form.studentAge) > 35) {
        nextErrors.studentAge = 'Enter student age (3–35).';
      }
      if (!form.studentClass) nextErrors.studentClass = 'Select the student class or grade.';
      if (!form.board) nextErrors.board = 'Select the education board.';
      if (form.subjects.length === 0)
        nextErrors.subjects = 'Select at least one subject required.';
    }

    if (targetStep === 2) {
      if (form.preferredDays.length === 0)
        nextErrors.preferredDays = 'Select at least one preferred day.';
      if (!form.preferredTimeSlot) nextErrors.preferredTimeSlot = 'Select a preferred time slot.';
      if (!form.sessionsPerWeek || form.sessionsPerWeek < 1 || form.sessionsPerWeek > 7) {
        nextErrors.sessionsPerWeek = 'Choose between 1 and 7 sessions per week.';
      }
      if (!form.preferredStartDate)
        nextErrors.preferredStartDate = 'Select a preferred start date.';
    }

    if (targetStep === 3) {
      if (
        !form.agreeTerms ||
        !form.agreePrivacy ||
        !form.agreeHomeEnvironment ||
        !form.agreeRefund ||
        !form.agreeTruth
      ) {
        nextErrors.agreements = 'All five agreement checkboxes must be ticked to proceed.';
      }
      if (form.paymentMethod === 'upi' && form.utr.trim().length < 6) {
        nextErrors.utr = 'Enter your valid UPI Transaction ID (UTR) after making the transfer.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(STEPS.length - 1, s + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showToast('Please fix the highlighted fields before continuing.', 'error');
    }
  };

  const handleBack = () => {
    setStep((s) => Math.max(0, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearDraft = () => {
    clearDraft('parent');
    setForm(INITIAL_FORM);
    setHasDraft(false);
    setErrors({});
    setStep(0);
    showToast('Saved form draft cleared.', 'info');
  };

  const gstAmount = Math.round((CONFIG.parentFee * CONFIG.gstPercent) / 100);
  const totalFee = CONFIG.parentFee + gstAmount;

  const allCheckboxesTicked =
    form.agreeTerms &&
    form.agreePrivacy &&
    form.agreeHomeEnvironment &&
    form.agreeRefund &&
    form.agreeTruth;

  const isSubmitDisabled =
    submitting ||
    !allCheckboxesTicked ||
    (form.paymentMethod === 'upi' && form.utr.trim().length < 6);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(0) || !validateStep(1) || !validateStep(2) || !validateStep(3)) {
      showToast('Please complete all required fields and checkboxes.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const parentId = generateNextParentId();
      const now = new Date().toISOString();

      if (form.paymentMethod === 'razorpay') {
        const payRes = await processRazorpayPayment({
          amountInRupees: totalFee,
          name: form.parentName.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          description: `Parent Registration (${parentId}) - ${CONFIG.brandName}`,
        });

        if (!payRes.success) {
          showToast(payRes.error || 'Payment failed or cancelled.', 'error');
          setSubmitting(false);
          return;
        }

        const record: ParentRecord = {
          id: parentId,
          type: 'parent',
          parentName: form.parentName.trim(),
          mobile: form.mobile.trim(),
          email: form.email.trim(),
          city: form.city.trim(),
          area: form.area.trim(),
          pincode: form.pincode.trim(),
          address: form.address.trim(),
          landmark: form.landmark.trim(),
          studentName: form.studentName.trim(),
          studentAge: form.studentAge.trim(),
          studentClass: form.studentClass,
          board: form.board,
          schoolName: form.schoolName.trim(),
          subjects: form.subjects,
          batchSize: form.batchSize,
          specialNeeds: form.specialNeeds.trim(),
          preferredTutorGender: form.preferredTutorGender,
          preferredDays: form.preferredDays,
          preferredTimeSlot: form.preferredTimeSlot,
          sessionsPerWeek: form.sessionsPerWeek,
          preferredStartDate: form.preferredStartDate,
          budgetRange: form.budgetRange,
          mode: 'Home Visit Only',
          additionalNotes: form.additionalNotes.trim(),
          feeAmount: totalFee,
          paymentMethod: 'razorpay',
          paymentStatus: 'Paid',
          razorpayPaymentId: payRes.paymentId,
          status: 'Verified',
          createdAt: now,
        };

        saveParent(record);
        savePayment({
          id: generateNextPaymentId(),
          registrationId: parentId,
          userType: 'parent',
          userName: record.parentName,
          mobile: record.mobile,
          amount: totalFee,
          method: 'razorpay',
          status: 'Paid',
          razorpayPaymentId: payRes.paymentId,
          isDemo: payRes.isDemo,
          createdAt: now,
          verifiedAt: now,
        });
      } else {
        // UPI with UTR
        const record: ParentRecord = {
          id: parentId,
          type: 'parent',
          parentName: form.parentName.trim(),
          mobile: form.mobile.trim(),
          email: form.email.trim(),
          city: form.city.trim(),
          area: form.area.trim(),
          pincode: form.pincode.trim(),
          address: form.address.trim(),
          landmark: form.landmark.trim(),
          studentName: form.studentName.trim(),
          studentAge: form.studentAge.trim(),
          studentClass: form.studentClass,
          board: form.board,
          schoolName: form.schoolName.trim(),
          subjects: form.subjects,
          batchSize: form.batchSize,
          specialNeeds: form.specialNeeds.trim(),
          preferredTutorGender: form.preferredTutorGender,
          preferredDays: form.preferredDays,
          preferredTimeSlot: form.preferredTimeSlot,
          sessionsPerWeek: form.sessionsPerWeek,
          preferredStartDate: form.preferredStartDate,
          budgetRange: form.budgetRange,
          mode: 'Home Visit Only',
          additionalNotes: form.additionalNotes.trim(),
          feeAmount: totalFee,
          paymentMethod: 'upi',
          paymentStatus: 'Pending Verification',
          utr: form.utr.trim(),
          status: 'Pending',
          createdAt: now,
        };

        saveParent(record);
        savePayment({
          id: generateNextPaymentId(),
          registrationId: parentId,
          userType: 'parent',
          userName: record.parentName,
          mobile: record.mobile,
          amount: totalFee,
          method: 'upi',
          status: 'Pending Verification',
          utr: form.utr.trim(),
          createdAt: now,
        });
      }

      clearDraft('parent');
      if (isAuthenticated && user?.role === 'parent') {
        await updateProfile({ linkedRegistrationId: parentId }).catch(() => undefined);
      }
      showToast(`Parent registration ${parentId} submitted successfully!`, 'success');
      navigate(`/success?id=${parentId}`);
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="min-h-screen bg-slate-50 py-10 lg:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Banner */}
        <div className="rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-indigo-800 text-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-indigo-200 tracking-wide">
                Parent Registration · 100% In-Person Home Tuition Only
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Find a Verified Home Tutor in Your Area
              </h1>
              <p className="text-sm text-indigo-100 mt-2 max-w-xl">
                Our tutor visits your home for a free 1-hour demo class before regular sessions
                start. Study materials & PYQs are unlocked upon verification.
              </p>
            </div>
            <div className="rounded-xl bg-white/15 backdrop-blur-xs border border-white/20 px-5 py-4 shrink-0 text-left md:text-right">
              <p className="text-xs text-indigo-100">One-Time Registration Fee</p>
              <p className="font-display text-2xl font-extrabold tabular-nums mt-0.5">
                {formatINR(totalFee)}
              </p>
              <p className="text-xs text-amber-300 font-medium mt-0.5">
                Free Home Demo Included
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 rounded-2xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-4 mb-3">
            <p className="text-xs sm:text-sm font-semibold text-slate-700">
              Step {step + 1} of {STEPS.length}:{' '}
              <span className="text-indigo-600">{STEPS[step]}</span>
            </p>
            {hasDraft && (
              <button
                type="button"
                onClick={handleClearDraft}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Draft</span>
              </button>
            )}
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {STEPS.map((label, idx) => (
              <div
                key={label}
                className={`text-xs font-medium truncate ${
                  idx === step
                    ? 'text-indigo-700 font-semibold'
                    : idx < step
                      ? 'text-emerald-700'
                      : 'text-slate-400'
                }`}
              >
                {idx + 1}. {label}
              </div>
            ))}
          </div>
        </div>

        {/* Form Container */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs"
        >
          {/* STEP 1: PARENT DETAILS */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  1. Parent Contact & Home Location
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Used strictly for matching a tutor in your pincode who can travel to your home.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label htmlFor="parentName" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Parent Full Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="parentName"
                    type="text"
                    value={form.parentName}
                    onChange={(e) => updateField('parentName', e.target.value)}
                    placeholder="e.g., Meenakshi Deshmukh"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                  />
                  <FieldError message={errors.parentName} />
                </div>

                <div>
                  <label htmlFor="mobile" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Mobile Number (10 digits) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="mobile"
                    type="tel"
                    maxLength={10}
                    value={form.mobile}
                    onChange={(e) => updateField('mobile', e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <FieldError message={errors.mobile} />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Email Address <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="parent@example.in"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <FieldError message={errors.email} />
                </div>

                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-slate-800 mb-1.5">
                    City <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="city"
                    type="text"
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <FieldError message={errors.city} />
                </div>

                <div>
                  <label htmlFor="area" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Area / Locality <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="area"
                    type="text"
                    value={form.area}
                    onChange={(e) => updateField('area', e.target.value)}
                    placeholder="e.g., Koramangala 4th Block"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <FieldError message={errors.area} />
                </div>

                <div>
                  <label htmlFor="pincode" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Pincode (6 digits) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="pincode"
                    type="text"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => updateField('pincode', e.target.value.replace(/\D/g, ''))}
                    placeholder="560034"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <FieldError message={errors.pincode} />
                </div>

                <div>
                  <label htmlFor="landmark" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Nearest Landmark
                  </label>
                  <input
                    id="landmark"
                    type="text"
                    value={form.landmark}
                    onChange={(e) => updateField('landmark', e.target.value)}
                    placeholder="e.g., Near Sony World Signal"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="address" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Full Home Address <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="address"
                    rows={3}
                    value={form.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="Flat / House No., Street, Apartment Name"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <p className="mt-1 text-xs text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>
                      Privacy guarantee: Your full home address is shared only with your matched
                      tutor, never publicly.
                    </span>
                  </p>
                  <FieldError message={errors.address} />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: STUDENT DETAILS */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  2. Student Academic Profile
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Tell us about the student so we match a tutor qualified in the right board and
                  subjects.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="studentName" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Student Full Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="studentName"
                    type="text"
                    value={form.studentName}
                    onChange={(e) => updateField('studentName', e.target.value)}
                    placeholder="e.g., Aarav Deshmukh"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <FieldError message={errors.studentName} />
                </div>

                <div>
                  <label htmlFor="studentAge" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Student Age (Years) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="studentAge"
                    type="number"
                    min={3}
                    max={35}
                    value={form.studentAge}
                    onChange={(e) => updateField('studentAge', e.target.value)}
                    placeholder="14"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <FieldError message={errors.studentAge} />
                </div>

                <div>
                  <label htmlFor="studentClass" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Class / Grade <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="studentClass"
                    value={form.studentClass}
                    onChange={(e) => updateField('studentClass', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="">Select Class / Grade</option>
                    {CONFIG.classes.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                  <FieldError message={errors.studentClass} />
                </div>

                <div>
                  <label htmlFor="board" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Board <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="board"
                    value={form.board}
                    onChange={(e) => updateField('board', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="">Select Board</option>
                    {CONFIG.boards.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <FieldError message={errors.board} />
                </div>

                <div>
                  <label htmlFor="schoolName" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Current School Name
                  </label>
                  <input
                    id="schoolName"
                    type="text"
                    value={form.schoolName}
                    onChange={(e) => updateField('schoolName', e.target.value)}
                    placeholder="e.g., National Public School"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label htmlFor="batchSize" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Number of Students in Home Batch
                  </label>
                  <select
                    id="batchSize"
                    value={form.batchSize}
                    onChange={(e) => updateField('batchSize', Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Student (1-on-1)' : 'Students'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Subjects Needed <span className="text-rose-600">*</span>
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {CONFIG.subjects.map((subj) => {
                      const checked = form.subjects.includes(subj);
                      return (
                        <label
                          key={subj}
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm cursor-pointer transition-colors ${
                            checked
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-900 font-medium'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArrayItem('subjects', subj)}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                          />
                          <span className="leading-snug">{subj}</span>
                        </label>
                      );
                    })}
                  </div>
                  <FieldError message={errors.subjects} />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="specialNeeds" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Any Learning Difficulty or Special Needs (Optional)
                  </label>
                  <textarea
                    id="specialNeeds"
                    rows={3}
                    value={form.specialNeeds}
                    onChange={(e) => updateField('specialNeeds', e.target.value)}
                    placeholder="Share if the student needs extra help with focus, dyslexia support, exam anxiety, or pace."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: TUITION REQUIREMENTS */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  3. Schedule & Home Visit Preferences
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Choose days and timings when the tutor should visit your home.
                </p>
              </div>

              {/* Locked Mode Highlight */}
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Home className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-indigo-950">
                      Tuition Mode: Home Visit Only (Tutor comes to your home)
                    </p>
                    <p className="text-xs text-indigo-800">
                      Locked policy — 100% in-person sessions at your home address, zero online
                      classes.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-indigo-700 whitespace-nowrap shrink-0">
                  In-Person
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="preferredTutorGender" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Preferred Tutor Gender
                  </label>
                  <select
                    id="preferredTutorGender"
                    value={form.preferredTutorGender}
                    onChange={(e) =>
                      updateField(
                        'preferredTutorGender',
                        e.target.value as 'Any' | 'Male' | 'Female'
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="Any">Any</option>
                    <option value="Female">Female Tutor Preferred</option>
                    <option value="Male">Male Tutor Preferred</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="preferredTimeSlot" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Preferred Time Slot <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="preferredTimeSlot"
                    value={form.preferredTimeSlot}
                    onChange={(e) => updateField('preferredTimeSlot', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {CONFIG.timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  <FieldError message={errors.preferredTimeSlot} />
                </div>

                <div className="sm:col-span-2">
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Preferred Days <span className="text-rose-600">*</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CONFIG.daysOfWeek.map((day) => {
                      const active = form.preferredDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleArrayItem('preferredDays', day)}
                          className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                  <FieldError message={errors.preferredDays} />
                </div>

                <div>
                  <label htmlFor="sessionsPerWeek" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Sessions Per Week <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="sessionsPerWeek"
                    value={form.sessionsPerWeek}
                    onChange={(e) => updateField('sessionsPerWeek', Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'day / week' : 'days / week'}
                      </option>
                    ))}
                  </select>
                  <FieldError message={errors.sessionsPerWeek} />
                </div>

                <div>
                  <label htmlFor="preferredStartDate" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Preferred Start Date <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="preferredStartDate"
                    type="date"
                    value={form.preferredStartDate}
                    onChange={(e) => updateField('preferredStartDate', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <FieldError message={errors.preferredStartDate} />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="budgetRange" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Monthly Tuition Budget Range (Paid directly to tutor after demo)
                  </label>
                  <select
                    id="budgetRange"
                    value={form.budgetRange}
                    onChange={(e) => updateField('budgetRange', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {CONFIG.budgetRanges.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="additionalNotes" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    id="additionalNotes"
                    rows={3}
                    value={form.additionalNotes}
                    onChange={(e) => updateField('additionalNotes', e.target.value)}
                    placeholder="Any parking instructions, society gate pass notes, or exam timeline."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: AGREEMENT & PAYMENT */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  4. Order Summary, Agreements & Payment
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Review your one-time registration fee and choose how to complete payment.
                </p>
              </div>

              {/* Order Summary Card */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">
                    Parent Registration Fee (One-Time · {form.studentClass || 'Home Tuition'})
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatINR(CONFIG.parentFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">
                    GST ({CONFIG.gstPercent === 0 ? 'Inclusive' : `${CONFIG.gstPercent}%`})
                  </span>
                  <span className="font-medium text-slate-700 tabular-nums">
                    {formatINR(gstAmount)}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between">
                  <span className="font-display font-bold text-slate-900">Total Payable</span>
                  <span className="font-display text-xl font-extrabold text-indigo-700 tabular-nums">
                    {formatINR(totalFee)}
                  </span>
                </div>
              </div>

              {/* Required Checkboxes */}
              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-900">
                  Required Declarations <span className="text-rose-600">*</span>
                </p>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.agreeTerms}
                    onChange={(e) => updateField('agreeTerms', e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span>
                    I agree to the{' '}
                    <Link to="/terms" target="_blank" className="text-indigo-600 underline">
                      Terms & Conditions
                    </Link>
                    .
                  </span>
                </label>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.agreePrivacy}
                    onChange={(e) => updateField('agreePrivacy', e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span>
                    I have read the{' '}
                    <Link to="/privacy" target="_blank" className="text-indigo-600 underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.agreeHomeEnvironment}
                    onChange={(e) => updateField('agreeHomeEnvironment', e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span>
                    I understand the tutor will visit my home in person and I will ensure a safe,
                    respectful learning environment.
                  </span>
                </label>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.agreeRefund}
                    onChange={(e) => updateField('agreeRefund', e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span>
                    I understand the registration fee is non-refundable once matching begins (per{' '}
                    <Link to="/refund" target="_blank" className="text-indigo-600 underline">
                      Refund Policy
                    </Link>
                    ).
                  </span>
                </label>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.agreeTruth}
                    onChange={(e) => updateField('agreeTruth', e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span>I confirm all information provided in this form is true and accurate.</span>
                </label>
                <FieldError message={errors.agreements} />
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-4">
                <p className="text-sm font-semibold text-slate-900">Choose Payment Method</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label
                    className={`rounded-2xl border p-4 cursor-pointer transition-all ${
                      form.paymentMethod === 'razorpay'
                        ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={form.paymentMethod === 'razorpay'}
                        onChange={() => updateField('paymentMethod', 'razorpay')}
                        className="text-indigo-600 focus:ring-indigo-600"
                      />
                      <CreditCard className="w-5 h-5 text-indigo-600" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">Pay Online (Razorpay)</p>
                        <p className="text-xs text-slate-500">Cards, Netbanking, Wallets</p>
                      </div>
                    </div>
                  </label>

                  <label
                    className={`rounded-2xl border p-4 cursor-pointer transition-all ${
                      form.paymentMethod === 'upi'
                        ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={form.paymentMethod === 'upi'}
                        onChange={() => updateField('paymentMethod', 'upi')}
                        className="text-indigo-600 focus:ring-indigo-600"
                      />
                      <QrCode className="w-5 h-5 text-indigo-600" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">Pay via Direct UPI</p>
                        <p className="text-xs text-slate-500">Scan QR & enter UTR</p>
                      </div>
                    </div>
                  </label>
                </div>

                {form.paymentMethod === 'razorpay' && isRazorpayDemoMode() && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900">
                    <span className="font-semibold">Demo Mode – no real money charged:</span>{' '}
                    Placeholder Razorpay key detected in configuration. Clicking submit simulates a
                    2-second test checkout and marks registration as Paid.
                  </div>
                )}

                {form.paymentMethod === 'upi' && (
                  <div className="space-y-4">
                    <UpiQrCode
                      upiId={CONFIG.upiId}
                      merchantName={CONFIG.upiMerchantName}
                      amount={totalFee}
                    />
                    <div>
                      <label htmlFor="utr" className="block text-sm font-medium text-slate-800 mb-1.5">
                        UPI Transaction ID (UTR) <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="utr"
                        type="text"
                        value={form.utr}
                        onChange={(e) => updateField('utr', e.target.value)}
                        placeholder="e.g., 431890221459"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                      />
                      <p className="mt-1 text-xs text-slate-500">
                        Your registration status will show as “Pending Verification” until our
                        team confirms the UTR.
                      </p>
                      <FieldError message={errors.utr} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
            {step > 0 ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Next Step</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitDisabled}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>
                      {form.paymentMethod === 'razorpay'
                        ? `Pay ${formatINR(totalFee)} & Register`
                        : 'Submit UPI Registration'}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
