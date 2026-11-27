import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  GraduationCap,
  ShieldCheck,
  MapPin,
  BookOpen,
  CalendarCheck,
  TrendingUp,
  Users,
  ArrowRight,
  ChevronDown,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { CONFIG } from '../config.js';
import { FadeIn } from '../components/FadeIn';
import { formatINR } from '../utils/validation';

const HERO_IMG = '/src/assets/images/hero_home_tuition_1795421168800.jpg';
const MATERIALS_IMG = '/src/assets/images/materials_study_pack_1795421168698.jpg';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Register & Pay One-Time Fee',
    description: `Parents pay ${formatINR(CONFIG.parentFee)} once and tutors pay ${formatINR(CONFIG.tutorFee)} once. Zero recurring platform commissions.`,
  },
  {
    step: '02',
    title: 'Same-Area Pin-to-Pin Matching',
    description: `We match parents and verified tutors living in the same pincode or neighbouring locality in ${CONFIG.city} for effortless commute.`,
  },
  {
    step: '03',
    title: 'Free In-Home Demo Class',
    description:
      'Your matched tutor visits your home in person for a 1-hour trial session so student and parent can evaluate teaching comfort.',
  },
  {
    step: '04',
    title: 'Regular Home Sessions & Study Packs',
    description:
      'Once approved, regular doorstep classes start on your schedule with full access to solved PYQs, notes, and worksheets.',
  },
];

const WHY_CHOOSE_US = [
  {
    icon: ShieldCheck,
    title: 'Verified Tutors Only',
    description:
      'Every tutor submits government ID, academic degrees, and two personal references before matching begins.',
  },
  {
    icon: Home,
    title: '100% Home Visits Only',
    description:
      'No Zoom fatigue or screen distractions. Tutors travel physically to your home for personal, face-to-face mentoring.',
  },
  {
    icon: MapPin,
    title: 'Same-Area Matching',
    description:
      'Matched strictly by pincode and travel radius so tutors arrive on time and stay consistent all academic year.',
  },
  {
    icon: CalendarCheck,
    title: 'Free First Demo Class',
    description:
      'Meet the tutor at home and experience a full trial lesson before agreeing on monthly tuition terms.',
  },
  {
    icon: BookOpen,
    title: 'Study Material Included',
    description:
      'Verified parents and tutors unlock our digital library of NCERT solutions, solved PYQs, and printable worksheets.',
  },
  {
    icon: TrendingUp,
    title: 'Parent Progress Updates',
    description:
      'Structured weekly feedback and monthly test tracking keep parents informed right at the dining table.',
  },
];

const CLASS_GROUPS = [
  {
    title: 'Foundation (Nursery – Class 5)',
    subjects: 'Phonics, English Reading, Mental Maths, EVS, Hindi & Homework Support',
    focus: 'Patient habit-building and joyful concept clarity at home.',
  },
  {
    title: 'Middle School (Class 6 – Class 8)',
    subjects: 'Mathematics, Science, English Grammar, Social Studies & Coding',
    focus: 'Strong NCERT & ICSE fundamentals plus Olympiad foundation.',
  },
  {
    title: 'Board Classes (Class 9 – Class 12)',
    subjects: 'Maths, Physics, Chemistry, Biology, Accountancy, Economics & CS',
    focus: 'Past-year board papers, answer presentation, and regular mock tests.',
  },
  {
    title: 'Competitive & College Prep',
    subjects: 'JEE Main, NEET, NTSE, Olympiads, Spoken English & Graduation',
    focus: 'Targeted 1-on-1 problem solving and speed drills at your desk.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Suresh & Kavita Subramanian',
    role: 'Parents of Class 10 CBSE Student, Koramangala',
    quote:
      'Our son struggled with Class 10 Maths theorems until VidyaSetu matched Ananya from two blocks away. After 4 months of home visits, his pre-board score rose from 64% to 89%.',
  },
  {
    name: 'Prashant Hegde',
    role: 'M.Sc Physics Home Tutor, Indiranagar',
    quote:
      'Paying a single one-time registration fee without monthly commission cuts is refreshing. I now teach three regular Class 11 students within 4 km of my home.',
  },
  {
    name: 'Farhana Begum',
    role: 'Parent of Class 7 ICSE Student, Jayanagar',
    quote:
      'I strictly wanted a female tutor who could visit our home in the evening rather than online classes. The match happened in 36 hours and the included worksheets are genuinely helpful.',
  },
];

const FAQS = [
  {
    q: 'What is the one-time registration fee?',
    a: `Parents pay a one-time registration fee of ${formatINR(CONFIG.parentFee)} and tutors pay ${formatINR(CONFIG.tutorFee)} once. There are no recurring platform fees or hidden charges.`,
  },
  {
    q: 'Is the registration fee refundable?',
    a: 'If we are unable to propose a matching tutor/student in your area within 48 hours of verification, you are eligible for a full refund under our Refund Policy. Once matching starts and contact details are shared, the fee is non-refundable.',
  },
  {
    q: 'Do you offer online classes?',
    a: 'No. We are strictly a 100% in-person home tuition service. The tutor physically travels to the student’s home so both meet at the same location.',
  },
  {
    q: 'Who pays the tutor’s monthly tuition fee?',
    a: 'Parents pay the agreed monthly tuition fee directly to the tutor after the free home demo class succeeds. We do not take any cut from the tutor’s monthly earnings.',
  },
  {
    q: 'How is safety ensured during home visits?',
    a: 'Tutors undergo government ID verification (Aadhaar/PAN/Passport), qualification checks, and two reference checks. Home addresses are never published and are shared only with the confirmed match.',
  },
  {
    q: 'How are parents and tutors matched?',
    a: 'Our coordinator matches based on shared pincode/locality, travel radius, class & board, subjects required, preferred gender, and matching time slots.',
  },
  {
    q: 'How do I unlock the Study Materials library?',
    a: 'Once your registration payment is verified, enter your registration ID (e.g., PAR-0001 or TUT-0001) on the Materials page to unlock instant downloads of PYQs, notes, and worksheets.',
  },
];

export function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgError, setHeroImgError] = useState(false);
  const [matImgError, setMatImgError] = useState(false);

  const previewMaterials = CONFIG.materials.slice(0, 3);

  return (
    <div className="bg-slate-50">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/70 to-amber-50/50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <p className="text-xs sm:text-sm font-semibold text-indigo-700 tracking-wide">
                In-Person Doorstep Home Tuition · Delhi, Noida, Gurugram · No Online Classes · Online Classes
              </p>

              <h1
                className="font-display font-extrabold text-slate-900 tracking-tight leading-[1.12]"
                style={{ fontSize: 'clamp(2.2rem, 4vw, 3.6rem)', textWrap: 'balance' }}
              >
                Expert Home Tutor at Your Doorstep
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Verified subject-expert tutors travel directly to your home for focused
                one-on-one sessions. Tutor and student meet at the{' '}
                <span className="font-semibold text-slate-900">same home location</span> — no
                screens, no commuting, and a free demo class before you commit.
              </p>

              {/* TWO LARGE CHOICE CARDS SIDE BY SIDE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {/* Card 1: Parent */}
                <div className="rounded-2xl bg-white border border-indigo-200 p-5 sm:p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold text-indigo-700 tabular-nums">
                        One-time {formatINR(CONFIG.parentFee)}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      I am a PARENT
                    </h2>
                    <ul className="space-y-1.5 text-sm text-slate-600">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                        <span>Verified local tutor visits your home</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                        <span>Free 1-hour home demo & study packs</span>
                      </li>
                    </ul>
                  </div>
                  <Link
                    to="/parent"
                    className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Register as Parent</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Card 2: Tutor */}
                <div className="rounded-2xl bg-white border border-emerald-200 p-5 sm:p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                        One-time {formatINR(CONFIG.tutorFee)}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      I am a TUTOR
                    </h2>
                    <ul className="space-y-1.5 text-sm text-slate-600">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>Home tuition students near your pincode</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>Keep 100% of monthly tuition fees</span>
                      </li>
                    </ul>
                  </div>
                  <Link
                    to="/tutor"
                    className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Register as Tutor</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Visual */}
            <div className="lg:col-span-5 flex">
              <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm min-h-[280px] lg:min-h-[440px]">
                {!heroImgError ? (
                  <img
                    src={HERO_IMG}
                    alt="Home tutor teaching a school student at a wooden study table inside the student's home"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-indigo-50 to-amber-50">
                    <Home className="w-12 h-12 text-indigo-600 mb-3" />
                    <p className="font-display font-bold text-slate-900">
                      Doorstep Home Tuition
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      In-person 1-on-1 mentoring in {CONFIG.city}
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-5 sm:p-6">
                  <p className="text-xs font-medium text-amber-300">
                    Same-Location Home Visits · Nursery to Class 12 & Competitive Prep
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-white mt-1">
                    Tutors visit your home in {CONFIG.city} within your preferred time slot
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Key Highlights Strip */}
          <div className="mt-10 pt-8 border-t border-slate-200/80 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">100%</p>
              <p className="text-sm text-slate-600">In-person home visits only</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {formatINR(CONFIG.parentFee)} / {formatINR(CONFIG.tutorFee)}
              </p>
              <p className="text-sm text-slate-600">One-time registration fee</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                48 hrs
              </p>
              <p className="text-sm text-slate-600">Typical same-pincode match time</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {CONFIG.materials.length}+ Packs
              </p>
              <p className="text-sm text-slate-600">PYQs, books & worksheets included</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-indigo-600">How It Works</p>
              <h2
                className="font-display text-3xl font-bold text-slate-900 mt-1 tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Four simple steps from registration to your first home class
              </h2>
              <p className="text-slate-600 mt-3 text-base">
                Both parent and tutor live in the same neighbourhood—we handle verification and
                matching so classes begin smoothly at the student’s doorstep.
              </p>
            </div>
          </FadeIn>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((item, idx) => (
              <FadeIn key={item.step} delayMs={idx * 70}>
                <div className="h-full rounded-2xl border border-slate-200 bg-slate-50/70 p-6 hover:bg-white hover:shadow-sm transition-all duration-200">
                  <span className="font-mono text-sm font-bold text-indigo-600 tabular-nums">
                    {item.step}.
                  </span>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-3">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.description}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-indigo-600">Why Choose Us</p>
              <h2
                className="font-display text-3xl font-bold text-slate-900 mt-1 tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Built for safety, neighbourhood convenience, and academic results
              </h2>
            </div>
          </FadeIn>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_US.map((card, idx) => {
              const Icon = card.icon;
              return (
                <FadeIn key={card.title} delayMs={idx * 50}>
                  <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">{card.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* SUBJECTS & CLASSES OFFERED */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-indigo-600">Curriculum Coverage</p>
                <h2
                  className="font-display text-3xl font-bold text-slate-900 mt-1 tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Classes 1 to 12, Boards & Competitive Exam Prep
                </h2>
                <p className="text-slate-600 mt-2 text-base">
                  Covering CBSE, ICSE, State Board, IB, and IGCSE across every major subject.
                </p>
              </div>
              <Link
                to="/parent"
                className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
              >
                <span>Request a Home Tutor</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {CLASS_GROUPS.map((group, idx) => (
              <FadeIn key={group.title} delayMs={idx * 60}>
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                  <h3 className="font-display text-lg font-bold text-slate-900">{group.title}</h3>
                  <p className="text-sm font-medium text-indigo-700 mt-2">{group.subjects}</p>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{group.focus}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* STUDY MATERIALS PREVIEW */}
      <section className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-indigo-600">Study Materials Included</p>
              <h2
                className="font-display text-3xl font-bold text-slate-900 mt-1 tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Books, Previous Year Questions, Notes & Practice Worksheets
              </h2>
              <p className="text-slate-600 mt-3 text-base">
                Registered parents and verified tutors get full download access to our curated
                question banks and chapter worksheets to use during home tuition sessions.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white aspect-[4/3]">
                {!matImgError ? (
                  <img
                    src={MATERIALS_IMG}
                    alt="Printed mathematics workbooks, science reference books, and spiral-bound exam question banks"
                    referrerPolicy="no-referrer"
                    onError={() => setMatImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-indigo-50">
                    <BookOpen className="w-10 h-10 text-indigo-600 mb-2" />
                    <p className="font-display font-semibold text-slate-900">
                      Curated Study Material Library
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {previewMaterials.map((item) => (
              <Link
                key={item.id}
                to="/materials"
                className="group rounded-2xl border border-slate-200 bg-white p-6 hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {item.category} · {item.board} · {item.className}
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900 mt-2 group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 line-clamp-2">{item.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
                  <span className="inline-flex items-center gap-1.5 text-slate-500 font-normal tabular-nums">
                    <FileText className="w-3.5 h-3.5" />
                    {item.pages} pages
                  </span>
                  <span>View in Library →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-indigo-600">Parents & Tutors</p>
              <h2
                className="font-display text-3xl font-bold text-slate-900 mt-1 tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Real progress inside homes across {CONFIG.city}
              </h2>
            </div>
          </FadeIn>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <FadeIn key={t.name} delayMs={idx * 60}>
                <figure className="h-full rounded-2xl border border-slate-200 bg-slate-50/70 p-6 flex flex-col justify-between">
                  <blockquote className="text-sm text-slate-700 leading-relaxed">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-5 pt-4 border-t border-slate-200">
                    <p className="font-display text-sm font-bold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{t.role}</p>
                  </figcaption>
                </figure>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section className="py-16 lg:py-20 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-10">
              <p className="text-sm font-semibold text-indigo-600">Frequently Asked Questions</p>
              <h2 className="font-display text-3xl font-bold text-slate-900 mt-1 tracking-tight">
                Clear answers before you register
              </h2>
            </div>
          </FadeIn>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <span className="font-display text-base font-semibold text-slate-900">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
