import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  Loader2,
  Trash2,
  CreditCard,
  QrCode,
  AlertCircle,
  Upload,
  Home,
} from 'lucide-react';
import { CONFIG } from '../config.js';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { UpiQrCode } from '../components/UpiQrCode';
import {
  clearDraft,
  findExistingMobile,
  generateNextPaymentId,
  generateNextTutorId,
  loadDraft,
  saveDraft,
  savePayment,
  saveTutor,
} from '../utils/storage';
import { isRazorpayDemoMode, processRazorpayPayment } from '../utils/razorpay';
import {
  formatINR,
  isValidEmail,
  isValidIndianMobile,
  isValidPincode,
  maskGovtId,
} from '../utils/validation';
import type { PaymentMethod, TutorRecord } from '../types';

const STEPS = [
  'Personal Details',
  'Qualifications & Experience',
  'Availability & Areas',
  'Verification & Agreement',
  'Payment',
];

interface TutorFormState {
  fullName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  email: string;
  city: string;
  area: string;
  pincode: string;
  address: string;
  profilePhoto: string;
  highestQualification: string;
  specialization: string;
  college: string;
  passingYear: string;
  experienceYears: string;
  subjects: string[];
  classes: string[];
  boards: string[];
  specialties: string[];
  bio: string;
  availableDays: string[];
  availableTimeSlots: string[];
  preferredAreas: string;
  maxTravelDistanceKm: string;
  ownTransport: 'Yes' | 'No' | 'Public transport';
  expectedMonthlyFee: string;
  govtIdType: string;
  govtIdRaw: string;
  govtIdMasked: string;
  idDocumentFileName: string;
  ref1Name: string;
  ref1Phone: string;
  ref1Relation: string;
  ref2Name: string;
  ref2Phone: string;
  ref2Relation: string;
  agreeCodeOfConduct: boolean;
  agreeBgCheck: boolean;
  agreeTermsPrivacy: boolean;
  agreeRefund: boolean;
  agreeTruth: boolean;
  paymentMethod: PaymentMethod;
  utr: string;
}

const INITIAL_FORM: TutorFormState = {
  fullName: '',
  dob: '',
  gender: 'Female',
  mobile: '',
  email: '',
  city: CONFIG.city,
  area: '',
  pincode: '',
  address: '',
  profilePhoto: '',
  highestQualification: '',
  specialization: '',
  college: '',
  passingYear: '',
  experienceYears: '2',
  subjects: [],
  classes: [],
  boards: ['CBSE'],
  specialties: [],
  bio: '',
  availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  availableTimeSlots: [CONFIG.timeSlots[2]],
  preferredAreas: '',
  maxTravelDistanceKm: '5 km',
  ownTransport: 'Yes',
  expectedMonthlyFee: '6000',
  govtIdType: 'Aadhaar Card',
  govtIdRaw: '',
  govtIdMasked: '',
  idDocumentFileName: '',
  ref1Name: '',
  ref1Phone: '',
  ref1Relation: '',
  ref2Name: '',
  ref2Phone: '',
  ref2Relation: '',
  agreeCodeOfConduct: false,
  agreeBgCheck: false,
  agreeTermsPrivacy: false,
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

export function TutorRegistrationPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, isAuthenticated, updateProfile } = useAuth();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<TutorFormState>(() => {
    const draft = loadDraft<Partial<TutorFormState>>('tutor');
    return draft ? { ...INITIAL_FORM, ...draft } : INITIAL_FORM;
  });
  const [hasDraft, setHasDraft] = useState<boolean>(() => Boolean(loadDraft('tutor')));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user && user.role === 'tutor') {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name,
        email: prev.email || user.email,
        mobile: prev.mobile || user.mobile,
      }));
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    saveDraft('tutor', form);
  }, [form]);

  const updateField = <K extends keyof TutorFormState>(key: K, value: TutorFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleArrayItem = (
    key: 'subjects' | 'classes' | 'boards' | 'specialties' | 'availableDays' | 'availableTimeSlots',
    item: string
  ) => {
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

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        profilePhoto: 'Profile photo must be 1 MB or smaller.',
      }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('profilePhoto', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleIdNumberBlur = () => {
    if (form.govtIdRaw.trim()) {
      const masked = maskGovtId(form.govtIdRaw);
      updateField('govtIdMasked', masked);
    }
  };

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 0) {
      if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
      if (!form.dob) nextErrors.dob = 'Date of birth is required.';
      if (!form.gender) nextErrors.gender = 'Select gender.';
      if (!isValidIndianMobile(form.mobile)) {
        nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
      } else {
        const existing = findExistingMobile(form.mobile);
        if (existing) {
          nextErrors.mobile = `This mobile number is already registered (${existing.id}).`;
        }
      }
      if (!isValidEmail(form.email)) nextErrors.email = 'Enter a valid email address.';
      if (!form.city.trim()) nextErrors.city = 'City is required.';
      if (!form.area.trim()) nextErrors.area = 'Area / locality is required.';
      if (!isValidPincode(form.pincode)) nextErrors.pincode = 'Enter a valid 6-digit pincode.';
      if (form.address.trim().length < 8)
        nextErrors.address = 'Please enter your current residential address.';
    }

    if (targetStep === 1) {
      if (!form.highestQualification)
        nextErrors.highestQualification = 'Select highest qualification.';
      if (!form.specialization.trim())
        nextErrors.specialization = 'Degree / subject specialization is required.';
      if (!form.college.trim()) nextErrors.college = 'College / university name is required.';
      if (!/^\d{4}$/.test(form.passingYear.trim()))
        nextErrors.passingYear = 'Enter a valid 4-digit year of passing.';
      if (form.experienceYears === '' || Number(form.experienceYears) < 0)
        nextErrors.experienceYears = 'Enter years of teaching experience.';
      if (form.subjects.length === 0)
        nextErrors.subjects = 'Select at least one subject you teach.';
      if (form.classes.length === 0) nextErrors.classes = 'Select at least one class level.';
      if (form.bio.trim().length < 50)
        nextErrors.bio = 'Please write a short teaching bio of at least 50 characters.';
    }

    if (targetStep === 2) {
      if (form.availableDays.length === 0)
        nextErrors.availableDays = 'Select at least one available day.';
      if (form.availableTimeSlots.length === 0)
        nextErrors.availableTimeSlots = 'Select at least one available time slot.';
      if (!form.preferredAreas.trim())
        nextErrors.preferredAreas = 'Enter areas/localities you can travel to.';
      if (!form.maxTravelDistanceKm)
        nextErrors.maxTravelDistanceKm = 'Select maximum travel distance.';
    }

    if (targetStep === 3) {
      if (!form.govtIdType) nextErrors.govtIdType = 'Select a government ID type.';
      if (form.govtIdRaw.trim().length < 6 && !form.govtIdMasked)
        nextErrors.govtIdRaw = 'Enter your government ID number.';
      if (!form.ref1Name.trim() || !isValidIndianMobile(form.ref1Phone) || !form.ref1Relation.trim()) {
        nextErrors.ref1 = 'Reference 1 requires full name, valid 10-digit phone, and relation.';
      }
      if (!form.ref2Name.trim() || !isValidIndianMobile(form.ref2Phone) || !form.ref2Relation.trim()) {
        nextErrors.ref2 = 'Reference 2 requires full name, valid 10-digit phone, and relation.';
      }
      if (
        !form.agreeCodeOfConduct ||
        !form.agreeBgCheck ||
        !form.agreeTermsPrivacy ||
        !form.agreeRefund ||
        !form.agreeTruth
      ) {
        nextErrors.agreements = 'All five tutor verification & agreement boxes must be checked.';
      }
    }

    if (targetStep === 4) {
      if (form.paymentMethod === 'upi' && form.utr.trim().length < 6) {
        nextErrors.utr = 'Enter your valid UPI Transaction ID (UTR).';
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
    clearDraft('tutor');
    setForm(INITIAL_FORM);
    setHasDraft(false);
    setErrors({});
    setStep(0);
    showToast('Saved tutor form draft cleared.', 'info');
  };

  const gstAmount = Math.round((CONFIG.tutorFee * CONFIG.gstPercent) / 100);
  const totalFee = CONFIG.tutorFee + gstAmount;

  const isSubmitDisabled =
    submitting || (form.paymentMethod === 'upi' && form.utr.trim().length < 6);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !validateStep(0) ||
      !validateStep(1) ||
      !validateStep(2) ||
      !validateStep(3) ||
      !validateStep(4)
    ) {
      showToast('Please complete all required fields before submitting.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const tutorId = generateNextTutorId();
      const now = new Date().toISOString();
      const maskedId = form.govtIdMasked || maskGovtId(form.govtIdRaw);

      if (form.paymentMethod === 'razorpay') {
        const payRes = await processRazorpayPayment({
          amountInRupees: totalFee,
          name: form.fullName.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          description: `Tutor Registration (${tutorId}) - ${CONFIG.brandName}`,
        });

        if (!payRes.success) {
          showToast(payRes.error || 'Payment failed or cancelled.', 'error');
          setSubmitting(false);
          return;
        }

        const record: TutorRecord = {
          id: tutorId,
          type: 'tutor',
          fullName: form.fullName.trim(),
          dob: form.dob,
          gender: form.gender,
          mobile: form.mobile.trim(),
          email: form.email.trim(),
          city: form.city.trim(),
          area: form.area.trim(),
          pincode: form.pincode.trim(),
          address: form.address.trim(),
          profilePhoto: form.profilePhoto || undefined,
          highestQualification: form.highestQualification,
          specialization: form.specialization.trim(),
          college: form.college.trim(),
          passingYear: form.passingYear.trim(),
          experienceYears: Number(form.experienceYears) || 0,
          subjects: form.subjects,
          classes: form.classes,
          boards: form.boards,
          specialties: form.specialties,
          bio: form.bio.trim(),
          availableDays: form.availableDays,
          availableTimeSlots: form.availableTimeSlots,
          preferredAreas: form.preferredAreas.trim(),
          maxTravelDistanceKm: form.maxTravelDistanceKm,
          ownTransport: form.ownTransport,
          expectedMonthlyFee: Number(form.expectedMonthlyFee) || 0,
          govtIdType: form.govtIdType,
          govtIdMasked: maskedId,
          idDocumentFileName: form.idDocumentFileName || 'Not attached',
          references: [
            {
              name: form.ref1Name.trim(),
              phone: form.ref1Phone.trim(),
              relation: form.ref1Relation.trim(),
            },
            {
              name: form.ref2Name.trim(),
              phone: form.ref2Phone.trim(),
              relation: form.ref2Relation.trim(),
            },
          ],
          isVerified: false,
          feeAmount: totalFee,
          paymentMethod: 'razorpay',
          paymentStatus: 'Paid',
          razorpayPaymentId: payRes.paymentId,
          status: 'Verified',
          createdAt: now,
        };

        saveTutor(record);
        savePayment({
          id: generateNextPaymentId(),
          registrationId: tutorId,
          userType: 'tutor',
          userName: record.fullName,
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
        const record: TutorRecord = {
          id: tutorId,
          type: 'tutor',
          fullName: form.fullName.trim(),
          dob: form.dob,
          gender: form.gender,
          mobile: form.mobile.trim(),
          email: form.email.trim(),
          city: form.city.trim(),
          area: form.area.trim(),
          pincode: form.pincode.trim(),
          address: form.address.trim(),
          profilePhoto: form.profilePhoto || undefined,
          highestQualification: form.highestQualification,
          specialization: form.specialization.trim(),
          college: form.college.trim(),
          passingYear: form.passingYear.trim(),
          experienceYears: Number(form.experienceYears) || 0,
          subjects: form.subjects,
          classes: form.classes,
          boards: form.boards,
          specialties: form.specialties,
          bio: form.bio.trim(),
          availableDays: form.availableDays,
          availableTimeSlots: form.availableTimeSlots,
          preferredAreas: form.preferredAreas.trim(),
          maxTravelDistanceKm: form.maxTravelDistanceKm,
          ownTransport: form.ownTransport,
          expectedMonthlyFee: Number(form.expectedMonthlyFee) || 0,
          govtIdType: form.govtIdType,
          govtIdMasked: maskedId,
          idDocumentFileName: form.idDocumentFileName || 'Not attached',
          references: [
            {
              name: form.ref1Name.trim(),
              phone: form.ref1Phone.trim(),
              relation: form.ref1Relation.trim(),
            },
            {
              name: form.ref2Name.trim(),
              phone: form.ref2Phone.trim(),
              relation: form.ref2Relation.trim(),
            },
          ],
          isVerified: false,
          feeAmount: totalFee,
          paymentMethod: 'upi',
          paymentStatus: 'Pending Verification',
          utr: form.utr.trim(),
          status: 'Pending',
          createdAt: now,
        };

        saveTutor(record);
        savePayment({
          id: generateNextPaymentId(),
          registrationId: tutorId,
          userType: 'tutor',
          userName: record.fullName,
          mobile: record.mobile,
          amount: totalFee,
          method: 'upi',
          status: 'Pending Verification',
          utr: form.utr.trim(),
          createdAt: now,
        });
      }

      clearDraft('tutor');
      if (isAuthenticated && user?.role === 'tutor') {
        await updateProfile({ linkedRegistrationId: tutorId }).catch(() => undefined);
      }
      showToast(`Tutor registration ${tutorId} submitted successfully!`, 'success');
      navigate(`/success?id=${tutorId}`);
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="min-h-screen bg-slate-50 py-10 lg:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Banner (Emerald Theme) */}
        <div className="rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-800 text-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-emerald-100 tracking-wide">
                Tutor Registration · In-Person Home Tuition Only
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Teach Local Students at Their Homes
              </h1>
              <p className="text-sm text-emerald-50 mt-2 max-w-xl">
                Connect with families in your neighbourhood pincode. Zero monthly commission
                cuts—keep 100% of your monthly tuition fees.
              </p>
            </div>
            <div className="rounded-xl bg-white/15 backdrop-blur-xs border border-white/20 px-5 py-4 shrink-0 text-left md:text-right">
              <p className="text-xs text-emerald-100">One-Time Registration Fee</p>
              <p className="font-display text-2xl font-extrabold tabular-nums mt-0.5">
                {formatINR(totalFee)}
              </p>
              <p className="text-xs text-amber-300 font-medium mt-0.5">
                Zero Commission on Monthly Fees
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 rounded-2xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-4 mb-3">
            <p className="text-xs sm:text-sm font-semibold text-slate-700">
              Step {step + 1} of {STEPS.length}:{' '}
              <span className="text-emerald-700">{STEPS[step]}</span>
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
              className="h-full bg-emerald-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {STEPS.map((label, idx) => (
              <div
                key={label}
                className={`text-xs font-medium truncate ${
                  idx === step
                    ? 'text-emerald-700 font-semibold'
                    : idx < step
                      ? 'text-emerald-600'
                      : 'text-slate-400'
                }`}
              >
                {idx + 1}. {label}
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs"
        >
          {/* STEP 1: PERSONAL DETAILS */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  1. Personal Details & Location
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  We use your pincode and area to match you with nearby students requiring home
                  visits.
                </p>
              </div>

              {/* Profile photo upload */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-200 overflow-hidden flex items-center justify-center shrink-0">
                  {form.profilePhoto ? (
                    <img
                      src={form.profilePhoto}
                      alt="Tutor profile preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <GraduationCap className="w-7 h-7 text-emerald-700" />
                  )}
                </div>
                <div className="flex-1">
                  <label
                    htmlFor="profilePhoto"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Profile Photo (Optional, Max 1 MB)
                  </label>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Stored locally for preview. Helps parents recognize you at their doorstep.
                  </p>
                  <input
                    id="profilePhoto"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="mt-2 block text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                  />
                  <FieldError message={errors.profilePhoto} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Full Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="e.g., Ananya Kulkarni"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.fullName} />
                </div>

                <div>
                  <label htmlFor="dob" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Date of Birth <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="dob"
                    type="date"
                    value={form.dob}
                    onChange={(e) => updateField('dob', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.dob} />
                </div>

                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Gender <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="gender"
                    value={form.gender}
                    onChange={(e) =>
                      updateField('gender', e.target.value as 'Male' | 'Female' | 'Other')
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                  <FieldError message={errors.gender} />
                </div>

                <div>
                  <label htmlFor="tutorMobile" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Mobile Number (10 digits) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="tutorMobile"
                    type="tel"
                    maxLength={10}
                    value={form.mobile}
                    onChange={(e) => updateField('mobile', e.target.value.replace(/\D/g, ''))}
                    placeholder="9900112233"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.mobile} />
                </div>

                <div>
                  <label htmlFor="tutorEmail" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Email Address <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="tutorEmail"
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="tutor@example.in"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.email} />
                </div>

                <div>
                  <label htmlFor="tutorCity" className="block text-sm font-medium text-slate-800 mb-1.5">
                    City <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="tutorCity"
                    type="text"
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.city} />
                </div>

                <div>
                  <label htmlFor="tutorArea" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Area / Locality <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="tutorArea"
                    type="text"
                    value={form.area}
                    onChange={(e) => updateField('area', e.target.value)}
                    placeholder="e.g., Indiranagar"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.area} />
                </div>

                <div>
                  <label htmlFor="tutorPincode" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Pincode (6 digits) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="tutorPincode"
                    type="text"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => updateField('pincode', e.target.value.replace(/\D/g, ''))}
                    placeholder="560038"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.pincode} />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="tutorAddress" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Current Address <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="tutorAddress"
                    rows={2}
                    value={form.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="House / Flat No., Street, Locality"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.address} />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: QUALIFICATIONS & EXPERIENCE */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  2. Qualifications & Teaching Experience
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Share your academic credentials, subjects, and boards you can teach in person.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="highestQualification" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Highest Qualification <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="highestQualification"
                    value={form.highestQualification}
                    onChange={(e) => updateField('highestQualification', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="">Select Qualification</option>
                    {CONFIG.qualifications.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                  <FieldError message={errors.highestQualification} />
                </div>

                <div>
                  <label htmlFor="specialization" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Degree / Subject Specialization <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="specialization"
                    type="text"
                    value={form.specialization}
                    onChange={(e) => updateField('specialization', e.target.value)}
                    placeholder="e.g., M.Sc Mathematics"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.specialization} />
                </div>

                <div>
                  <label htmlFor="college" className="block text-sm font-medium text-slate-800 mb-1.5">
                    College / University Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="college"
                    type="text"
                    value={form.college}
                    onChange={(e) => updateField('college', e.target.value)}
                    placeholder="e.g., Bengaluru University"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.college} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="passingYear" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Passing Year <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="passingYear"
                      type="text"
                      maxLength={4}
                      value={form.passingYear}
                      onChange={(e) =>
                        updateField('passingYear', e.target.value.replace(/\D/g, ''))
                      }
                      placeholder="2020"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <FieldError message={errors.passingYear} />
                  </div>

                  <div>
                    <label htmlFor="experienceYears" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Experience (Yrs) <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="experienceYears"
                      type="number"
                      min={0}
                      max={40}
                      value={form.experienceYears}
                      onChange={(e) => updateField('experienceYears', e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <FieldError message={errors.experienceYears} />
                  </div>
                </div>

                {/* Subjects */}
                <div className="sm:col-span-2">
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Subjects You Teach <span className="text-rose-600">*</span>
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {CONFIG.subjects.map((subj) => {
                      const checked = form.subjects.includes(subj);
                      return (
                        <label
                          key={subj}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs sm:text-sm cursor-pointer ${
                            checked
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArrayItem('subjects', subj)}
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                          />
                          <span>{subj}</span>
                        </label>
                      );
                    })}
                  </div>
                  <FieldError message={errors.subjects} />
                </div>

                {/* Classes */}
                <div className="sm:col-span-2">
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Classes You Teach <span className="text-rose-600">*</span>
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {CONFIG.classes.map((cls) => {
                      const checked = form.classes.includes(cls);
                      return (
                        <label
                          key={cls}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs sm:text-sm cursor-pointer ${
                            checked
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArrayItem('classes', cls)}
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                          />
                          <span>{cls}</span>
                        </label>
                      );
                    })}
                  </div>
                  <FieldError message={errors.classes} />
                </div>

                {/* Boards */}
                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Boards You Are Comfortable With
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CONFIG.boards.map((b) => {
                      const checked = form.boards.includes(b);
                      return (
                        <button
                          key={b}
                          type="button"
                          onClick={() => toggleArrayItem('boards', b)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                            checked
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {b}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Specialties */}
                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Specialties (Optional)
                  </span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {CONFIG.specialties.map((sp) => {
                      const checked = form.specialties.includes(sp);
                      return (
                        <label
                          key={sp}
                          className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArrayItem('specialties', sp)}
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                          />
                          <span>{sp}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Bio */}
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="bio" className="block text-sm font-medium text-slate-800">
                      Short Bio & Teaching Approach <span className="text-rose-600">*</span>
                    </label>
                    <span
                      className={`text-xs tabular-nums ${
                        form.bio.trim().length >= 50 ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {form.bio.trim().length}/50 min chars
                    </span>
                  </div>
                  <textarea
                    id="bio"
                    rows={3}
                    value={form.bio}
                    onChange={(e) => updateField('bio', e.target.value)}
                    placeholder="Describe your teaching style, track record with past students, and how you plan weekly assessments."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.bio} />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: AVAILABILITY & AREAS */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  3. Availability & Home-Visit Service Areas
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Tutors travel physically to the student’s home. Select your reachable localities
                  and schedule.
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3">
                <Home className="w-5 h-5 text-emerald-700 shrink-0" />
                <p className="text-xs sm:text-sm text-emerald-950 font-medium">
                  In-Person Home Tuition Only: You will visit the student’s residence in your
                  selected service areas.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Available Days <span className="text-rose-600">*</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CONFIG.daysOfWeek.map((day) => {
                      const active = form.availableDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleArrayItem('availableDays', day)}
                          className={`px-4 py-2 rounded-xl text-sm font-medium border cursor-pointer ${
                            active
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                  <FieldError message={errors.availableDays} />
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Available Time Slots <span className="text-rose-600">*</span>
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {CONFIG.timeSlots.map((slot) => {
                      const checked = form.availableTimeSlots.includes(slot);
                      return (
                        <label
                          key={slot}
                          className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer ${
                            checked
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArrayItem('availableTimeSlots', slot)}
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                          />
                          <span>{slot}</span>
                        </label>
                      );
                    })}
                  </div>
                  <FieldError message={errors.availableTimeSlots} />
                </div>

                <div>
                  <label htmlFor="preferredAreas" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Preferred Areas You Can Reach (comma separated){' '}
                    <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="preferredAreas"
                    type="text"
                    value={form.preferredAreas}
                    onChange={(e) => updateField('preferredAreas', e.target.value)}
                    placeholder="e.g., Indiranagar, Domlur, Koramangala, HSR Layout"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <FieldError message={errors.preferredAreas} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label htmlFor="maxTravelDistanceKm" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Max Travel Distance <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="maxTravelDistanceKm"
                      value={form.maxTravelDistanceKm}
                      onChange={(e) => updateField('maxTravelDistanceKm', e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      {['1 km', '2 km', '3 km', '5 km', '8 km', '10 km', '15 km', '20 km', '25+ km'].map(
                        (d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        )
                      )}
                    </select>
                    <FieldError message={errors.maxTravelDistanceKm} />
                  </div>

                  <div>
                    <label htmlFor="ownTransport" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Own Transport?
                    </label>
                    <select
                      id="ownTransport"
                      value={form.ownTransport}
                      onChange={(e) =>
                        updateField(
                          'ownTransport',
                          e.target.value as 'Yes' | 'No' | 'Public transport'
                        )
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="Yes">Yes (Two-wheeler / Car)</option>
                      <option value="Public transport">Public transport</option>
                      <option value="No">No (Walkable distance only)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="expectedMonthlyFee" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Expected Monthly Fee / Student (₹)
                    </label>
                    <input
                      id="expectedMonthlyFee"
                      type="number"
                      min={1000}
                      step={500}
                      value={form.expectedMonthlyFee}
                      onChange={(e) => updateField('expectedMonthlyFee', e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: VERIFICATION & AGREEMENT */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  4. Identity Verification, References & Code of Conduct
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Parents invite verified tutors into their homes. Accurate ID and two references
                  are mandatory.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="govtIdType" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Government ID Type <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="govtIdType"
                    value={form.govtIdType}
                    onChange={(e) => updateField('govtIdType', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {CONFIG.govtIdTypes.map((id) => (
                      <option key={id} value={id}>
                        {id}
                      </option>
                    ))}
                  </select>
                  <FieldError message={errors.govtIdType} />
                </div>

                <div>
                  <label htmlFor="govtIdRaw" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Government ID Number <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="govtIdRaw"
                    type="text"
                    value={form.govtIdMasked || form.govtIdRaw}
                    onFocus={() => {
                      if (form.govtIdMasked) updateField('govtIdMasked', '');
                    }}
                    onBlur={handleIdNumberBlur}
                    onChange={(e) => updateField('govtIdRaw', e.target.value)}
                    placeholder="Enter ID number (masked automatically)"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  {form.govtIdMasked && (
                    <p className="mt-1 text-xs text-emerald-700 font-mono">
                      Masked for privacy: {form.govtIdMasked}
                    </p>
                  )}
                  <FieldError message={errors.govtIdRaw} />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="idDocUpload"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    Upload ID Document (Filename recorded only in demo)
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3">
                    <Upload className="w-4 h-4 text-slate-500 shrink-0" />
                    <input
                      id="idDocUpload"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) updateField('idDocumentFileName', file.name);
                      }}
                      className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-white file:text-slate-700 file:border file:border-slate-200"
                    />
                    {form.idDocumentFileName && (
                      <span className="text-xs font-medium text-emerald-700 truncate">
                        Recorded: {form.idDocumentFileName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* References */}
              <div className="space-y-4">
                <p className="text-sm font-semibold text-slate-900">
                  Two Personal / Professional References <span className="text-rose-600">*</span>
                </p>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <p className="text-xs font-semibold text-slate-600">Reference 1</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Full Name *"
                      value={form.ref1Name}
                      onChange={(e) => updateField('ref1Name', e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="10-digit Mobile *"
                      value={form.ref1Phone}
                      onChange={(e) =>
                        updateField('ref1Phone', e.target.value.replace(/\D/g, ''))
                      }
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <input
                      type="text"
                      placeholder="Relation (e.g., Colleague) *"
                      value={form.ref1Relation}
                      onChange={(e) => updateField('ref1Relation', e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <FieldError message={errors.ref1} />
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <p className="text-xs font-semibold text-slate-600">Reference 2</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Full Name *"
                      value={form.ref2Name}
                      onChange={(e) => updateField('ref2Name', e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="10-digit Mobile *"
                      value={form.ref2Phone}
                      onChange={(e) =>
                        updateField('ref2Phone', e.target.value.replace(/\D/g, ''))
                      }
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <input
                      type="text"
                      placeholder="Relation (e.g., Parent) *"
                      value={form.ref2Relation}
                      onChange={(e) => updateField('ref2Relation', e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <FieldError message={errors.ref2} />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="space-y-3 pt-2">
                <p className="text-sm font-semibold text-slate-900">
                  Tutor Code of Conduct & Policies <span className="text-rose-600">*</span>
                </p>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.agreeCodeOfConduct}
                    onChange={(e) => updateField('agreeCodeOfConduct', e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span>
                    I agree to the Tutor Code of Conduct (punctuality, safety, respectful behavior,
                    and no private tuition outside the platform for matched students during the
                    first 6 months).
                  </span>
                </label>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.agreeBgCheck}
                    onChange={(e) => updateField('agreeBgCheck', e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span>I consent to background and police verification checks.</span>
                </label>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.agreeTermsPrivacy}
                    onChange={(e) => updateField('agreeTermsPrivacy', e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span>
                    I agree to the{' '}
                    <Link to="/terms" target="_blank" className="text-emerald-700 underline">
                      Terms & Conditions
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy" target="_blank" className="text-emerald-700 underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.agreeRefund}
                    onChange={(e) => updateField('agreeRefund', e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span>
                    I understand the registration fee is non-refundable once matching begins (per{' '}
                    <Link to="/refund" target="_blank" className="text-emerald-700 underline">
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
                    className="mt-1 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span>All information and qualifications provided are true and verifiable.</span>
                </label>
                <FieldError message={errors.agreements} />
              </div>
            </div>
          )}

          {/* STEP 5: PAYMENT */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  5. Complete One-Time Tutor Registration Fee
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Once paid and verified, you will be matched with parents in your locality.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">
                    Tutor Registration Fee (One-Time · Zero Monthly Commission)
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatINR(CONFIG.tutorFee)}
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
                  <span className="font-display text-xl font-extrabold text-emerald-700 tabular-nums">
                    {formatINR(totalFee)}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-sm font-semibold text-slate-900">Choose Payment Method</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label
                    className={`rounded-2xl border p-4 cursor-pointer transition-all ${
                      form.paymentMethod === 'razorpay'
                        ? 'border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="tutorPaymentMethod"
                        checked={form.paymentMethod === 'razorpay'}
                        onChange={() => updateField('paymentMethod', 'razorpay')}
                        className="text-emerald-600 focus:ring-emerald-600"
                      />
                      <CreditCard className="w-5 h-5 text-emerald-600" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">Pay Online (Razorpay)</p>
                        <p className="text-xs text-slate-500">Cards, Netbanking, Wallets</p>
                      </div>
                    </div>
                  </label>

                  <label
                    className={`rounded-2xl border p-4 cursor-pointer transition-all ${
                      form.paymentMethod === 'upi'
                        ? 'border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="tutorPaymentMethod"
                        checked={form.paymentMethod === 'upi'}
                        onChange={() => updateField('paymentMethod', 'upi')}
                        className="text-emerald-600 focus:ring-emerald-600"
                      />
                      <QrCode className="w-5 h-5 text-emerald-600" />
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
                    Placeholder Razorpay key active. Clicking submit simulates a 2-second checkout
                    and marks your registration as Paid.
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
                      <label htmlFor="tutorUtr" className="block text-sm font-medium text-slate-800 mb-1.5">
                        UPI Transaction ID (UTR) <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="tutorUtr"
                        type="text"
                        value={form.utr}
                        onChange={(e) => updateField('utr', e.target.value)}
                        placeholder="e.g., 431890221459"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                      <FieldError message={errors.utr} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Controls */}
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
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Next Step</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitDisabled}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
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
