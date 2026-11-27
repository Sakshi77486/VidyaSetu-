import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Award,
  FileCheck2,
  BookOpenCheck,
  CalendarDays,
  Handshake,
  CalendarClock,
  Wallet,
  Bell,
  LifeBuoy,
  CheckCircle2,
  MapPin,
  Home,
  Lock,
  Phone,
  Mail,
  MessageCircle,
  BookOpen,
  Download,
  Plus,
  Check,
  XCircle,
  Sparkles,
  FileText,
  Upload,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { CONFIG } from '../config.js';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import { ReceiptModal } from '../components/ReceiptModal.js';
import type {
  MeetingRecord,
  MeetingStatus,
  MeetingType,
  NotificationRecord,
  PaymentRecord,
  TutorRecord,
} from '../types.js';
import {
  getCandidateParentsForTutor,
  getContactMessages,
  getMeetingsForTutor,
  getNotificationsForTarget,
  getPayments,
  getTutorById,
  getTutors,
  markAllNotificationsRead,
  markNotificationRead,
  respondToProposal,
  saveContactMessage,
  saveMeeting,
  updateMeetingStatus,
  updateTutor,
} from '../utils/storage.js';
import { exportToCsv } from '../utils/csv.js';
import {
  formatDateShort,
  formatINR,
  isValidEmail,
  isValidIndianMobile,
  isValidPincode,
  maskGovtId,
} from '../utils/validation.js';

type TutorSectionId =
  | 'overview'
  | 'profile'
  | 'qualifications'
  | 'documents'
  | 'preferences'
  | 'availability'
  | 'proposals'
  | 'meetings'
  | 'payments'
  | 'notifications'
  | 'support';

const TUTOR_NAV_ITEMS: Array<{
  id: TutorSectionId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'qualifications', label: 'Qualifications', icon: Award },
  { id: 'documents', label: 'Documents', icon: FileCheck2 },
  { id: 'preferences', label: 'Teaching Preferences', icon: BookOpenCheck },
  { id: 'availability', label: 'Availability', icon: CalendarDays },
  { id: 'proposals', label: 'Match Proposals', icon: Handshake },
  { id: 'meetings', label: 'Meetings', icon: CalendarClock },
  { id: 'payments', label: 'Payment History', icon: Wallet },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'support', label: 'Support', icon: LifeBuoy },
];

function StatusBadge({ status }: { status: string }) {
  const styles =
    status === 'Paid' ||
    status === 'Verified' ||
    status === 'Matched' ||
    status === 'Active' ||
    status === 'Completed' ||
    status === 'Accepted'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : status === 'Demo Scheduled' || status === 'Scheduled'
        ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
        : status === 'Cancelled' || status === 'Declined' || status === 'Closed'
          ? 'bg-rose-50 text-rose-800 border-rose-200'
          : 'bg-amber-50 text-amber-800 border-amber-200';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-xs font-semibold whitespace-nowrap ${styles}`}
    >
      {status}
    </span>
  );
}

export function TutorDashboardPage() {
  const { user, isAuthenticated, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [activeSection, setActiveSection] = useState<TutorSectionId>('overview');
  const [refreshTick, setRefreshTick] = useState(0);

  const allTutors = useMemo(() => {
    void refreshTick;
    return getTutors();
  }, [refreshTick]);

  const initialTutorId = useMemo(() => {
    if (user?.linkedRegistrationId) {
      const linked = getTutorById(user.linkedRegistrationId);
      if (linked) return linked.id;
    }
    if (user) {
      const byContact = allTutors.find(
        (t) => t.mobile === user.mobile || t.email.toLowerCase() === user.email.toLowerCase()
      );
      if (byContact) return byContact.id;
    }
    return allTutors[0]?.id || '';
  }, [user, allTutors]);

  const [selectedTutorId, setSelectedTutorId] = useState(initialTutorId);

  useEffect(() => {
    if (!selectedTutorId && initialTutorId) {
      setSelectedTutorId(initialTutorId);
    }
  }, [initialTutorId, selectedTutorId]);

  const activeTutor: TutorRecord | undefined = useMemo(() => {
    void refreshTick;
    return allTutors.find((t) => t.id === selectedTutorId) || allTutors[0];
  }, [allTutors, selectedTutorId, refreshTick]);

  const candidates = useMemo(() => {
    void refreshTick;
    return activeTutor ? getCandidateParentsForTutor(activeTutor) : [];
  }, [activeTutor, refreshTick]);

  const meetings: MeetingRecord[] = useMemo(() => {
    void refreshTick;
    return activeTutor ? getMeetingsForTutor(activeTutor.id) : [];
  }, [activeTutor, refreshTick]);

  const payments: PaymentRecord[] = useMemo(() => {
    void refreshTick;
    if (!activeTutor) return [];
    return getPayments().filter((p) => p.registrationId === activeTutor.id);
  }, [activeTutor, refreshTick]);

  const notifications: NotificationRecord[] = useMemo(() => {
    void refreshTick;
    return activeTutor ? getNotificationsForTarget(activeTutor.id) : [];
  }, [activeTutor, refreshTick]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Forms
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    dob: '',
    gender: 'Female' as 'Male' | 'Female' | 'Other',
    mobile: '',
    email: '',
    city: CONFIG.city,
    area: '',
    pincode: '',
    address: '',
    profilePhoto: '',
  });

  const [qualForm, setQualForm] = useState({
    highestQualification: '',
    specialization: '',
    college: '',
    passingYear: '',
    experienceYears: 0,
    bio: '',
  });

  const [docForm, setDocForm] = useState({
    govtIdType: CONFIG.govtIdTypes[0],
    govtIdMasked: '',
    newIdNumber: '',
    idDocumentFileName: '',
    ref1Name: '',
    ref1Phone: '',
    ref1Relation: '',
    ref2Name: '',
    ref2Phone: '',
    ref2Relation: '',
  });

  const [prefForm, setPrefForm] = useState({
    subjects: [] as string[],
    classes: [] as string[],
    boards: [] as string[],
    specialties: [] as string[],
    expectedMonthlyFee: 6000,
  });

  const [availForm, setAvailForm] = useState({
    availableDays: [] as string[],
    availableTimeSlots: [] as string[],
    preferredAreas: '',
    maxTravelDistanceKm: '5 km',
    ownTransport: 'Yes' as 'Yes' | 'No' | 'Public transport',
  });

  useEffect(() => {
    if (!activeTutor) return;
    setProfileForm({
      fullName: activeTutor.fullName,
      dob: activeTutor.dob,
      gender: activeTutor.gender,
      mobile: activeTutor.mobile,
      email: activeTutor.email,
      city: activeTutor.city,
      area: activeTutor.area,
      pincode: activeTutor.pincode,
      address: activeTutor.address,
      profilePhoto: activeTutor.profilePhoto || '',
    });
    setQualForm({
      highestQualification: activeTutor.highestQualification,
      specialization: activeTutor.specialization,
      college: activeTutor.college,
      passingYear: activeTutor.passingYear,
      experienceYears: activeTutor.experienceYears,
      bio: activeTutor.bio,
    });
    setDocForm({
      govtIdType: activeTutor.govtIdType,
      govtIdMasked: activeTutor.govtIdMasked,
      newIdNumber: '',
      idDocumentFileName: activeTutor.idDocumentFileName,
      ref1Name: activeTutor.references[0]?.name || '',
      ref1Phone: activeTutor.references[0]?.phone || '',
      ref1Relation: activeTutor.references[0]?.relation || '',
      ref2Name: activeTutor.references[1]?.name || '',
      ref2Phone: activeTutor.references[1]?.phone || '',
      ref2Relation: activeTutor.references[1]?.relation || '',
    });
    setPrefForm({
      subjects: activeTutor.subjects,
      classes: activeTutor.classes,
      boards: activeTutor.boards,
      specialties: activeTutor.specialties,
      expectedMonthlyFee: activeTutor.expectedMonthlyFee,
    });
    setAvailForm({
      availableDays: activeTutor.availableDays,
      availableTimeSlots: activeTutor.availableTimeSlots,
      preferredAreas: activeTutor.preferredAreas,
      maxTravelDistanceKm: activeTutor.maxTravelDistanceKm,
      ownTransport: activeTutor.ownTransport,
    });
  }, [activeTutor]);

  // Meetings
  const [meetingFilter, setMeetingFilter] = useState<'All' | MeetingStatus>('All');
  const [showScheduleMeeting, setShowScheduleMeeting] = useState(false);
  const [newMeeting, setNewMeeting] = useState({
    parentId: '',
    meetingType: 'Home Demo Class' as MeetingType,
    date: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
    timeSlot: CONFIG.timeSlots[2] || 'Evening (4:00 PM – 7:30 PM)',
    notes: '',
  });

  useEffect(() => {
    if (!newMeeting.parentId && candidates.length > 0) {
      setNewMeeting((prev) => ({ ...prev, parentId: candidates[0].parent.id }));
    }
  }, [candidates, newMeeting.parentId]);

  // Receipts Modal
  const [receiptPayment, setReceiptPayment] = useState<PaymentRecord | null>(null);

  // Notifications
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');

  // Support
  const [supportText, setSupportText] = useState('');
  const supportTickets = useMemo(() => {
    void refreshTick;
    if (!activeTutor) return [];
    return getContactMessages().filter(
      (m) =>
        m.mobile === activeTutor.mobile ||
        m.email.toLowerCase() === activeTutor.email.toLowerCase()
    );
  }, [activeTutor, refreshTick]);

  const bump = () => setRefreshTick((t) => t + 1);

  if (!activeTutor) {
    return (
      <div className="min-h-[calc(100vh-12rem)] bg-slate-50 py-14 px-4">
        <div className="max-w-xl mx-auto rounded-2xl bg-white border border-slate-200 p-8 text-center">
          <Award className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-slate-900">Tutor Dashboard</h1>
          <p className="text-sm text-slate-600 mt-2">
            No tutor profile was found yet. Complete your home tutor registration to receive
            nearby student requests and manage your teaching schedule.
          </p>
          <Link
            to="/tutor"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Register as Tutor</span>
          </Link>
        </div>
      </div>
    );
  }

  // Handlers
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      showToast('Profile photo must be under 1 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfileForm((p) => ({ ...p, profilePhoto: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profileForm.fullName.trim().length < 2) {
      showToast('Enter your full name.', 'error');
      return;
    }
    if (!isValidIndianMobile(profileForm.mobile)) {
      showToast('Enter a valid 10-digit Indian mobile number.', 'error');
      return;
    }
    if (!isValidEmail(profileForm.email)) {
      showToast('Enter a valid email address.', 'error');
      return;
    }
    if (!isValidPincode(profileForm.pincode)) {
      showToast('Enter a valid 6-digit pincode.', 'error');
      return;
    }
    updateTutor(activeTutor.id, {
      fullName: profileForm.fullName.trim(),
      dob: profileForm.dob,
      gender: profileForm.gender,
      mobile: profileForm.mobile.trim(),
      email: profileForm.email.trim(),
      city: profileForm.city.trim(),
      area: profileForm.area.trim(),
      pincode: profileForm.pincode.trim(),
      address: profileForm.address.trim(),
      profilePhoto: profileForm.profilePhoto || undefined,
    });
    if (isAuthenticated && user) {
      try {
        await updateProfile({
          name: profileForm.fullName.trim(),
          mobile: profileForm.mobile.trim(),
          linkedRegistrationId: activeTutor.id,
        });
      } catch {
        // Local profile still saved
      }
    }
    bump();
    showToast('Tutor profile updated.', 'success');
  };

  const handleSaveQualifications = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qualForm.specialization.trim() || !qualForm.college.trim()) {
      showToast('Enter specialization and college/university.', 'error');
      return;
    }
    updateTutor(activeTutor.id, {
      highestQualification: qualForm.highestQualification,
      specialization: qualForm.specialization.trim(),
      college: qualForm.college.trim(),
      passingYear: qualForm.passingYear.trim(),
      experienceYears: Number(qualForm.experienceYears) || 0,
      bio: qualForm.bio.trim(),
    });
    bump();
    showToast('Academic qualifications saved.', 'success');
  };

  const handleSaveDocuments = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.ref1Name.trim() || !isValidIndianMobile(docForm.ref1Phone)) {
      showToast('Enter a valid name and 10-digit mobile for Reference 1.', 'error');
      return;
    }
    if (!docForm.ref2Name.trim() || !isValidIndianMobile(docForm.ref2Phone)) {
      showToast('Enter a valid name and 10-digit mobile for Reference 2.', 'error');
      return;
    }
    const nextMasked = docForm.newIdNumber.trim()
      ? maskGovtId(docForm.newIdNumber)
      : docForm.govtIdMasked;

    updateTutor(activeTutor.id, {
      govtIdType: docForm.govtIdType,
      govtIdMasked: nextMasked,
      idDocumentFileName: docForm.idDocumentFileName || activeTutor.idDocumentFileName,
      references: [
        {
          name: docForm.ref1Name.trim(),
          phone: docForm.ref1Phone.trim(),
          relation: docForm.ref1Relation.trim(),
        },
        {
          name: docForm.ref2Name.trim(),
          phone: docForm.ref2Phone.trim(),
          relation: docForm.ref2Relation.trim(),
        },
      ],
    });
    setDocForm((d) => ({ ...d, govtIdMasked: nextMasked, newIdNumber: '' }));
    bump();
    showToast('Verification documents & references updated.', 'success');
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    if (prefForm.subjects.length === 0 || prefForm.classes.length === 0) {
      showToast('Select at least one subject and one class.', 'error');
      return;
    }
    updateTutor(activeTutor.id, {
      subjects: prefForm.subjects,
      classes: prefForm.classes,
      boards: prefForm.boards,
      specialties: prefForm.specialties,
      expectedMonthlyFee: Number(prefForm.expectedMonthlyFee) || 5000,
    });
    bump();
    showToast('Teaching preferences updated.', 'success');
  };

  const handleSaveAvailability = (e: React.FormEvent) => {
    e.preventDefault();
    if (availForm.availableDays.length === 0 || availForm.availableTimeSlots.length === 0) {
      showToast('Select at least one available day and time slot.', 'error');
      return;
    }
    updateTutor(activeTutor.id, {
      availableDays: availForm.availableDays,
      availableTimeSlots: availForm.availableTimeSlots,
      preferredAreas: availForm.preferredAreas.trim(),
      maxTravelDistanceKm: availForm.maxTravelDistanceKm,
      ownTransport: availForm.ownTransport,
    });
    bump();
    showToast('Availability & travel radius saved.', 'success');
  };

  const toggleInArray = (arr: string[], item: string): string[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const handleProposalDecision = (parentId: string, decision: 'Accepted' | 'Declined') => {
    const res = respondToProposal({
      parentId,
      tutorId: activeTutor.id,
      actor: 'tutor',
      decision,
    });
    bump();
    if (decision === 'Accepted') {
      showToast(
        res.matchId
          ? `Match confirmed (${res.matchId})! Parent contact & home address unlocked.`
          : 'Proposal accepted. Contact details unlock once the parent confirms.',
        'success'
      );
    } else {
      showToast('Inquiry declined.', 'info');
    }
  };

  const handleScheduleMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    const parent = candidates.find((c) => c.parent.id === newMeeting.parentId)?.parent;
    if (!parent) {
      showToast('Select a parent request.', 'error');
      return;
    }
    if (!newMeeting.date) {
      showToast('Select a date.', 'error');
      return;
    }
    saveMeeting({
      parentId: parent.id,
      tutorId: activeTutor.id,
      title: `${newMeeting.meetingType} for ${parent.studentName} (${parent.studentClass})`,
      meetingType: newMeeting.meetingType,
      date: newMeeting.date,
      timeSlot: newMeeting.timeSlot,
      location: `${parent.area} (${parent.pincode})`,
      notes: newMeeting.notes.trim(),
      createdBy: 'tutor',
    });
    setShowScheduleMeeting(false);
    setNewMeeting((prev) => ({ ...prev, notes: '' }));
    bump();
    showToast('Home demo / meeting scheduled.', 'success');
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (supportText.trim().length < 10) {
      showToast('Please enter at least 10 characters.', 'error');
      return;
    }
    saveContactMessage({
      name: activeTutor.fullName,
      mobile: activeTutor.mobile,
      email: activeTutor.email,
      role: 'Tutor',
      area: `${activeTutor.area} (${activeTutor.pincode})`,
      message: `[${activeTutor.id}] ${supportText.trim()}`,
    });
    setSupportText('');
    bump();
    showToast('Support ticket submitted.', 'success');
  };

  const filteredMeetings =
    meetingFilter === 'All'
      ? meetings
      : meetings.filter((m) => m.status === meetingFilter);

  const visibleNotifications =
    notifFilter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  const upcomingMeeting = meetings.find((m) => m.status === 'Scheduled');
  const whatsappHelpUrl = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(
    `Hello ${CONFIG.brandName}, I am Tutor ${activeTutor.fullName} (ID: ${activeTutor.id}, ${activeTutor.area} - ${activeTutor.pincode}). Need support with student matching.`
  )}`;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Workspace Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
                  Tutor Dashboard
                </h1>
                <span className="font-mono text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  {activeTutor.id}
                </span>
                <StatusBadge status={activeTutor.isVerified ? 'Verified' : activeTutor.status} />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 truncate mt-0.5">
                {activeTutor.fullName} · {activeTutor.specialization} · {activeTutor.area},{' '}
                <span className="font-mono">{activeTutor.pincode}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {allTutors.length > 1 && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                <span className="hidden sm:inline font-medium">Profile:</span>
                <select
                  value={activeTutor.id}
                  onChange={(e) => setSelectedTutorId(e.target.value)}
                  aria-label="Select tutor profile"
                  className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {allTutors.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id} · {t.fullName}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <Link
              to="/materials"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
              <span>Study Materials</span>
            </Link>
            <Link
              to="/tutor"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Tutor</span>
            </Link>
          </div>
        </div>

        {/* Mobile / Tablet Section Switcher */}
        <div className="lg:hidden border-t border-slate-200 px-4 py-2.5 overflow-x-auto">
          <nav className="flex items-center gap-1.5 min-w-max" aria-label="Tutor dashboard mobile sections">
            {TUTOR_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.id === 'notifications' && unreadCount > 0 && (
                    <span
                      className={`ml-0.5 px-1.5 py-0.2 rounded-md text-[10px] font-mono ${
                        active ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Workspace Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="flex gap-8 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0 sticky top-24">
            <div className="rounded-2xl bg-white border border-slate-200 p-3 space-y-1">
              <p className="px-3 pt-1.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Tutor Portal
              </p>
              <nav aria-label="Tutor dashboard sidebar" className="space-y-1">
                {TUTOR_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-50 text-emerald-800 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-emerald-700' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === 'notifications' && unreadCount > 0 && (
                        <span className="font-mono text-xs font-semibold px-1.5 py-0.5 rounded-md bg-emerald-600 text-white">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="mt-4 pt-3 border-t border-slate-200 px-3 pb-1 text-xs text-slate-500 space-y-1">
                <p className="font-semibold text-slate-700">Zero Monthly Commission</p>
                <p>Keep 100% of direct monthly tuition from parents.</p>
              </div>
            </div>
          </aside>

          {/* Section Content Area */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* 1. OVERVIEW */}
            {activeSection === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="rounded-2xl bg-white border border-slate-200 p-5">
                    <p className="text-xs font-medium text-slate-500">Verification</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-bold text-slate-900">
                        {activeTutor.isVerified ? 'ID Verified' : 'Under Review'}
                      </span>
                      <ShieldCheck
                        className={`w-5 h-5 shrink-0 ${
                          activeTutor.isVerified ? 'text-emerald-600' : 'text-amber-500'
                        }`}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{activeTutor.govtIdType}</p>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-5">
                    <p className="text-xs font-medium text-slate-500">Match Proposals</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                        {candidates.length}
                      </span>
                      <Handshake className="w-5 h-5 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {candidates.filter((c) => c.samePincode).length} in pincode{' '}
                      <span className="font-mono">{activeTutor.pincode}</span>
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-5">
                    <p className="text-xs font-medium text-slate-500">Scheduled Demos</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                        {meetings.filter((m) => m.status === 'Scheduled').length}
                      </span>
                      <CalendarClock className="w-5 h-5 text-indigo-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {meetings.filter((m) => m.status === 'Completed').length} completed visits
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-5">
                    <p className="text-xs font-medium text-slate-500">Expected Fee</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
                        {formatINR(activeTutor.expectedMonthlyFee)}/mo
                      </span>
                      <Wallet className="w-5 h-5 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      Reg Fee: {formatINR(activeTutor.feeAmount)} ({activeTutor.paymentStatus})
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-base font-bold text-slate-900">
                        Teaching Snapshot
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveSection('preferences')}
                        className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Edit Preferences
                      </button>
                    </div>
                    <dl className="grid grid-cols-2 gap-3 text-sm">
                      <div className="col-span-2">
                        <dt className="text-xs text-slate-500">Subjects</dt>
                        <dd className="font-semibold text-slate-900 mt-0.5">
                          {activeTutor.subjects.join(' · ')}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Classes</dt>
                        <dd className="text-slate-800 mt-0.5">
                          {activeTutor.classes.slice(0, 4).join(', ')}
                          {activeTutor.classes.length > 4
                            ? ` +${activeTutor.classes.length - 4}`
                            : ''}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Boards</dt>
                        <dd className="text-slate-800 mt-0.5">{activeTutor.boards.join(', ')}</dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-xs text-slate-500">Home-Visit Coverage</dt>
                        <dd className="text-slate-800 mt-0.5">
                          {activeTutor.preferredAreas} · Max {activeTutor.maxTravelDistanceKm} (
                          Own transport: {activeTutor.ownTransport})
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-base font-bold text-slate-900">
                        Next Home Demo Visit
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveSection('meetings')}
                        className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                      >
                        All Meetings
                      </button>
                    </div>

                    {upcomingMeeting ? (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-emerald-800">
                            {upcomingMeeting.meetingType}
                          </span>
                          <StatusBadge status={upcomingMeeting.status} />
                        </div>
                        <p className="font-semibold text-slate-900 text-sm">
                          {upcomingMeeting.title}
                        </p>
                        <p className="text-xs text-slate-600 tabular-nums">
                          {formatDateShort(upcomingMeeting.date)} · {upcomingMeeting.timeSlot}
                        </p>
                        <p className="text-xs text-slate-600 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>{upcomingMeeting.location}</span>
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center space-y-2">
                        <p className="text-sm text-slate-600">
                          No home visits scheduled right now.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveSection('proposals')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          <span>Review Parent Inquiries</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Notifications */}
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Recent Notifications
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection('notifications')}
                      className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                    >
                      View all ({notifications.length})
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-sm text-slate-500">No notifications yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {notifications.slice(0, 3).map((n) => (
                        <div key={n.id} className="py-3 flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                              {!n.read && (
                                <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                              )}
                              <span>{n.title}</span>
                            </p>
                            <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                          </div>
                          <span className="text-xs text-slate-400 shrink-0 tabular-nums">
                            {formatDateShort(n.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. MY PROFILE */}
            {activeSection === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">My Profile</h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Personal details and residential pincode used for nearby home-visit matches.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer self-start">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{profileForm.profilePhoto ? 'Change Photo' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {profileForm.profilePhoto && (
                  <div className="flex items-center gap-3">
                    <img
                      src={profileForm.profilePhoto}
                      alt={profileForm.fullName}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => setProfileForm((p) => ({ ...p, profilePhoto: '' }))}
                      className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove photo
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="tName" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="tName"
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="tGender" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Gender
                    </label>
                    <select
                      id="tGender"
                      value={profileForm.gender}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          gender: e.target.value as 'Male' | 'Female' | 'Other',
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="tDob" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Date of Birth
                    </label>
                    <input
                      id="tDob"
                      type="date"
                      value={profileForm.dob}
                      onChange={(e) => setProfileForm((p) => ({ ...p, dob: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="tMobile" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      id="tMobile"
                      type="tel"
                      maxLength={10}
                      value={profileForm.mobile}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          mobile: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="tEmail" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="tEmail"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="tCity" className="block text-sm font-medium text-slate-800 mb-1.5">
                      City
                    </label>
                    <input
                      id="tCity"
                      type="text"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="tArea" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Locality / Area
                    </label>
                    <input
                      id="tArea"
                      type="text"
                      value={profileForm.area}
                      onChange={(e) => setProfileForm((p) => ({ ...p, area: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="tPin" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Pincode
                    </label>
                    <input
                      id="tPin"
                      type="text"
                      maxLength={6}
                      value={profileForm.pincode}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          pincode: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="tAddr" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Residential Address (kept private, verification only)
                    </label>
                    <textarea
                      id="tAddr"
                      rows={2}
                      value={profileForm.address}
                      onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Save Profile
                  </button>
                </div>
              </form>
            )}

            {/* 3. QUALIFICATIONS */}
            {activeSection === 'qualifications' && (
              <form
                onSubmit={handleSaveQualifications}
                className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6"
              >
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Academic Qualifications & Bio
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Parents review your degree, college, and teaching background before selecting a
                    home demo.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="qDeg" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Highest Qualification
                    </label>
                    <select
                      id="qDeg"
                      value={qualForm.highestQualification}
                      onChange={(e) =>
                        setQualForm((q) => ({ ...q, highestQualification: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      {CONFIG.qualifications.map((q) => (
                        <option key={q} value={q}>
                          {q}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="qSpec" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Specialization / Major
                    </label>
                    <input
                      id="qSpec"
                      type="text"
                      value={qualForm.specialization}
                      onChange={(e) =>
                        setQualForm((q) => ({ ...q, specialization: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="qCollege" className="block text-sm font-medium text-slate-800 mb-1.5">
                      University / College
                    </label>
                    <input
                      id="qCollege"
                      type="text"
                      value={qualForm.college}
                      onChange={(e) => setQualForm((q) => ({ ...q, college: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="qYear" className="block text-sm font-medium text-slate-800 mb-1.5">
                        Passing Year
                      </label>
                      <input
                        id="qYear"
                        type="text"
                        maxLength={4}
                        value={qualForm.passingYear}
                        onChange={(e) =>
                          setQualForm((q) => ({
                            ...q,
                            passingYear: e.target.value.replace(/\D/g, ''),
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="qExp" className="block text-sm font-medium text-slate-800 mb-1.5">
                        Exp (Years)
                      </label>
                      <input
                        id="qExp"
                        type="number"
                        min={0}
                        max={50}
                        value={qualForm.experienceYears}
                        onChange={(e) =>
                          setQualForm((q) => ({ ...q, experienceYears: Number(e.target.value) }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="qBio" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Teaching Bio & Methodology
                    </label>
                    <textarea
                      id="qBio"
                      rows={4}
                      value={qualForm.bio}
                      onChange={(e) => setQualForm((q) => ({ ...q, bio: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Save Qualifications
                  </button>
                </div>
              </form>
            )}

            {/* 4. DOCUMENTS */}
            {activeSection === 'documents' && (
              <form
                onSubmit={handleSaveDocuments}
                className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Documents & References
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Government ID verification and two personal/academic references required for
                      in-home tuition safety.
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold self-start ${
                      activeTutor.isVerified
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}
                  >
                    {activeTutor.isVerified ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {activeTutor.isVerified ? 'ID & References Verified' : 'Verification Pending'}
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="dType" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Government ID Type
                    </label>
                    <select
                      id="dType"
                      value={docForm.govtIdType}
                      onChange={(e) => setDocForm((d) => ({ ...d, govtIdType: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      {CONFIG.govtIdTypes.map((idType) => (
                        <option key={idType} value={idType}>
                          {idType}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1.5">
                      On-File Masked ID
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={docForm.govtIdMasked || 'Not provided'}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono text-slate-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="dNewId" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Update ID Number (auto-masked)
                    </label>
                    <input
                      id="dNewId"
                      type="text"
                      value={docForm.newIdNumber}
                      onChange={(e) => setDocForm((d) => ({ ...d, newIdNumber: e.target.value }))}
                      placeholder="Leave blank to keep existing"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1.5">
                      ID Proof File
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="flex-1 truncate rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-mono text-slate-700">
                        {docForm.idDocumentFileName || 'No file attached'}
                      </span>
                      <label className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap">
                        Replace
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) setDocForm((d) => ({ ...d, idDocumentFileName: f.name }));
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Two References */}
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">Personal / Academic References</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Ref 1 Name"
                      value={docForm.ref1Name}
                      onChange={(e) => setDocForm((d) => ({ ...d, ref1Name: e.target.value }))}
                      className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="Ref 1 Mobile"
                      value={docForm.ref1Phone}
                      onChange={(e) =>
                        setDocForm((d) => ({ ...d, ref1Phone: e.target.value.replace(/\D/g, '') }))
                      }
                      className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
                    />
                    <input
                      type="text"
                      placeholder="Relation (e.g., Principal)"
                      value={docForm.ref1Relation}
                      onChange={(e) => setDocForm((d) => ({ ...d, ref1Relation: e.target.value }))}
                      className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Ref 2 Name"
                      value={docForm.ref2Name}
                      onChange={(e) => setDocForm((d) => ({ ...d, ref2Name: e.target.value }))}
                      className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="Ref 2 Mobile"
                      value={docForm.ref2Phone}
                      onChange={(e) =>
                        setDocForm((d) => ({ ...d, ref2Phone: e.target.value.replace(/\D/g, '') }))
                      }
                      className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
                    />
                    <input
                      type="text"
                      placeholder="Relation (e.g., Past Parent)"
                      value={docForm.ref2Relation}
                      onChange={(e) => setDocForm((d) => ({ ...d, ref2Relation: e.target.value }))}
                      className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Save Documents & References
                  </button>
                </div>
              </form>
            )}

            {/* 5. TEACHING PREFERENCES */}
            {activeSection === 'preferences' && (
              <form
                onSubmit={handleSavePreferences}
                className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6"
              >
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Teaching Preferences
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Configure subjects, grades, education boards, specialties, and expected monthly
                    tuition fee.
                  </p>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Subjects You Teach ({prefForm.subjects.length})
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CONFIG.subjects.map((sub) => {
                      const active = prefForm.subjects.includes(sub);
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() =>
                            setPrefForm((p) => ({
                              ...p,
                              subjects: toggleInArray(p.subjects, sub),
                            }))
                          }
                          className={`px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                            active
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {sub}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Classes / Grades ({prefForm.classes.length})
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CONFIG.classes.map((cls) => {
                      const active = prefForm.classes.includes(cls);
                      return (
                        <button
                          key={cls}
                          type="button"
                          onClick={() =>
                            setPrefForm((p) => ({
                              ...p,
                              classes: toggleInArray(p.classes, cls),
                            }))
                          }
                          className={`px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                            active
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {cls}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <span className="block text-sm font-medium text-slate-800 mb-2">Boards</span>
                    <div className="flex flex-wrap gap-2">
                      {CONFIG.boards.map((board) => {
                        const active = prefForm.boards.includes(board);
                        return (
                          <button
                            key={board}
                            type="button"
                            onClick={() =>
                              setPrefForm((p) => ({
                                ...p,
                                boards: toggleInArray(p.boards, board),
                              }))
                            }
                            className={`px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                              active
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {board}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pFee" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Expected Monthly Fee (INR ₹)
                    </label>
                    <input
                      id="pFee"
                      type="number"
                      min={1500}
                      step={500}
                      value={prefForm.expectedMonthlyFee}
                      onChange={(e) =>
                        setPrefForm((p) => ({
                          ...p,
                          expectedMonthlyFee: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Paid directly by parents with zero platform commission.
                    </p>
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Specialties (Optional)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CONFIG.specialties.map((sp) => {
                      const active = prefForm.specialties.includes(sp);
                      return (
                        <button
                          key={sp}
                          type="button"
                          onClick={() =>
                            setPrefForm((p) => ({
                              ...p,
                              specialties: toggleInArray(p.specialties, sp),
                            }))
                          }
                          className={`px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                            active
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {sp}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Save Teaching Preferences
                  </button>
                </div>
              </form>
            )}

            {/* 6. AVAILABILITY */}
            {activeSection === 'availability' && (
              <form
                onSubmit={handleSaveAvailability}
                className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Availability & Commute Radius
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Set the days, time slots, and nearby neighbourhoods you can visit in person.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 self-start">
                    <Home className="w-3.5 h-3.5 text-amber-700" />
                    <span>Home Visits Only</span>
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Available Days
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CONFIG.daysOfWeek.map((day) => {
                      const active = availForm.availableDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() =>
                            setAvailForm((a) => ({
                              ...a,
                              availableDays: toggleInArray(a.availableDays, day),
                            }))
                          }
                          className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                            active
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Available Time Slots
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {CONFIG.timeSlots.map((slot) => {
                      const active = availForm.availableTimeSlots.includes(slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() =>
                            setAvailForm((a) => ({
                              ...a,
                              availableTimeSlots: toggleInArray(a.availableTimeSlots, slot),
                            }))
                          }
                          className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left cursor-pointer ${
                            active
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-3">
                    <label htmlFor="aAreas" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Preferred Localities for Home Visits
                    </label>
                    <input
                      id="aAreas"
                      type="text"
                      value={availForm.preferredAreas}
                      onChange={(e) =>
                        setAvailForm((a) => ({ ...a, preferredAreas: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="aDist" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Max Travel Radius
                    </label>
                    <select
                      id="aDist"
                      value={availForm.maxTravelDistanceKm}
                      onChange={(e) =>
                        setAvailForm((a) => ({ ...a, maxTravelDistanceKm: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      {['2 km', '3 km', '5 km', '6 km', '8 km', '10 km', '15 km'].map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="aTrans" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Own Transport
                    </label>
                    <select
                      id="aTrans"
                      value={availForm.ownTransport}
                      onChange={(e) =>
                        setAvailForm((a) => ({
                          ...a,
                          ownTransport: e.target.value as 'Yes' | 'No' | 'Public transport',
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="Yes">Yes</option>
                      <option value="Public transport">Public transport</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Save Availability
                  </button>
                </div>
              </form>
            )}

            {/* 7. MATCH PROPOSALS */}
            {activeSection === 'proposals' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Nearby Parent Inquiries & Match Proposals
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Student requests ranked by pincode proximity ({activeTutor.pincode}) and subject
                    overlap. Home address & phone unlock once both parties accept or admin confirms.
                  </p>
                </div>

                {candidates.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
                    No parent requests available yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {candidates.map(({ parent, match, proposal, samePincode, subjectOverlap }) => {
                      const parentDecision = proposal?.parentDecision || 'Pending';
                      const tutorDecision = proposal?.tutorDecision || 'Pending';
                      const contactUnlocked = Boolean(
                        match || (parentDecision === 'Accepted' && tutorDecision === 'Accepted')
                      );

                      return (
                        <div
                          key={parent.id}
                          className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-display text-base font-bold text-slate-900">
                                  {parent.studentClass} · {parent.board}
                                </h3>
                                <span className="font-mono text-xs text-slate-500">{parent.id}</span>
                                {samePincode && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                                    <Sparkles className="w-3 h-3" /> Same Pincode
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-slate-600 mt-1">
                                Guardian: {parent.parentName} · Student: {parent.studentName}
                              </p>
                              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                <span>
                                  {parent.area} ({parent.pincode}) · {parent.sessionsPerWeek}{' '}
                                  sessions/week
                                </span>
                              </p>
                            </div>

                            <div className="text-left sm:text-right shrink-0">
                              <p className="text-xs text-slate-500">Parent Budget</p>
                              <p className="font-display text-base font-bold text-slate-900 tabular-nums">
                                {parent.budgetRange}
                              </p>
                              <div className="mt-1">
                                {match ? (
                                  <StatusBadge status={match.status} />
                                ) : (
                                  <StatusBadge status={tutorDecision} />
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 rounded-xl border border-slate-200 p-3.5">
                            <div>
                              <span className="text-slate-500">Subjects Needed:</span>{' '}
                              <span className="font-semibold text-slate-900">
                                {parent.subjects.join(', ')}
                              </span>
                              {subjectOverlap.length > 0 && (
                                <span className="block text-emerald-700 mt-0.5">
                                  Matches your profile: {subjectOverlap.join(', ')}
                                </span>
                              )}
                            </div>
                            <div>
                              <span className="text-slate-500">Schedule:</span>{' '}
                              <span className="font-semibold text-slate-900">
                                {parent.preferredDays.join(', ')} · {parent.preferredTimeSlot}
                              </span>
                            </div>
                          </div>

                          {contactUnlocked ? (
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                              <div>
                                <p className="text-xs font-semibold text-emerald-800">
                                  Confirmed Home-Visit Details Unlocked {match ? `(${match.id})` : ''}
                                </p>
                                <p className="font-mono font-bold text-emerald-950 mt-0.5">
                                  {parent.mobile} · {parent.email}
                                </p>
                                <p className="text-xs text-emerald-900 mt-0.5">
                                  Address: {parent.address}
                                  {parent.landmark ? ` (${parent.landmark})` : ''}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewMeeting((prev) => ({ ...prev, parentId: parent.id }));
                                  setActiveSection('meetings');
                                  setShowScheduleMeeting(true);
                                }}
                                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                              >
                                Propose Home Demo
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <Lock className="w-3.5 h-3.5 text-slate-400" />
                                <span>
                                  Parent decision: <strong>{parentDecision}</strong> · Your response:{' '}
                                  <strong>{tutorDecision}</strong>
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                {tutorDecision !== 'Declined' && (
                                  <button
                                    type="button"
                                    onClick={() => handleProposalDecision(parent.id, 'Declined')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Decline</span>
                                  </button>
                                )}
                                {tutorDecision !== 'Accepted' && (
                                  <button
                                    type="button"
                                    onClick={() => handleProposalDecision(parent.id, 'Accepted')}
                                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Accept Inquiry</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 8. MEETINGS */}
            {activeSection === 'meetings' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Home Visit & Demo Meetings
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Track your upcoming 1-hour doorstep demo classes and regular home tuition
                      check-ins.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowScheduleMeeting((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold self-start cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{showScheduleMeeting ? 'Close Form' : 'Propose Meeting'}</span>
                  </button>
                </div>

                {showScheduleMeeting && (
                  <form
                    onSubmit={handleScheduleMeeting}
                    className="rounded-2xl bg-white border border-emerald-200 p-6 space-y-4"
                  >
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Propose Home Demo / Meeting
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="tmParent" className="block text-xs font-semibold text-slate-700 mb-1">
                          Select Parent / Student
                        </label>
                        <select
                          id="tmParent"
                          value={newMeeting.parentId}
                          onChange={(e) =>
                            setNewMeeting((m) => ({ ...m, parentId: e.target.value }))
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        >
                          {candidates.map((c) => (
                            <option key={c.parent.id} value={c.parent.id}>
                              {c.parent.parentName} ({c.parent.id} · {c.parent.studentClass})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="tmType" className="block text-xs font-semibold text-slate-700 mb-1">
                          Meeting Type
                        </label>
                        <select
                          id="tmType"
                          value={newMeeting.meetingType}
                          onChange={(e) =>
                            setNewMeeting((m) => ({
                              ...m,
                              meetingType: e.target.value as MeetingType,
                            }))
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        >
                          <option value="Home Demo Class">Home Demo Class</option>
                          <option value="Parent-Tutor Check-in">Parent-Tutor Check-in</option>
                          <option value="Regular Session">Regular Session</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="tmDate" className="block text-xs font-semibold text-slate-700 mb-1">
                          Date
                        </label>
                        <input
                          id="tmDate"
                          type="date"
                          value={newMeeting.date}
                          onChange={(e) => setNewMeeting((m) => ({ ...m, date: e.target.value }))}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label htmlFor="tmSlot" className="block text-xs font-semibold text-slate-700 mb-1">
                          Time Slot
                        </label>
                        <select
                          id="tmSlot"
                          value={newMeeting.timeSlot}
                          onChange={(e) =>
                            setNewMeeting((m) => ({ ...m, timeSlot: e.target.value }))
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        >
                          {CONFIG.timeSlots.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="tmNotes" className="block text-xs font-semibold text-slate-700 mb-1">
                          Session Plan / Notes
                        </label>
                        <input
                          id="tmNotes"
                          type="text"
                          value={newMeeting.notes}
                          onChange={(e) => setNewMeeting((m) => ({ ...m, notes: e.target.value }))}
                          placeholder="e.g., Bring solved CBSE sample worksheets for initial assessment"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowScheduleMeeting(false)}
                        className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm Schedule
                      </button>
                    </div>
                  </form>
                )}

                <div className="flex flex-wrap gap-2">
                  {(['All', 'Scheduled', 'Completed', 'Cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setMeetingFilter(status)}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                        meetingFilter === status
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                {filteredMeetings.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
                    No meetings match this filter.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredMeetings.map((mtg) => (
                      <div
                        key={mtg.id}
                        className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs text-slate-500">{mtg.id}</span>
                            <span className="text-xs font-semibold text-emerald-700">
                              {mtg.meetingType}
                            </span>
                            <StatusBadge status={mtg.status} />
                          </div>
                          <h3 className="font-semibold text-slate-900 text-sm">{mtg.title}</h3>
                          <p className="text-xs text-slate-600 tabular-nums">
                            {formatDateShort(mtg.date)} · {mtg.timeSlot} · {mtg.location}
                          </p>
                          {mtg.notes && <p className="text-xs text-slate-500">{mtg.notes}</p>}
                        </div>

                        {mtg.status === 'Scheduled' && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                updateMeetingStatus(mtg.id, 'Completed');
                                bump();
                                showToast('Meeting marked as completed.', 'success');
                              }}
                              className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                            >
                              Mark Completed
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updateMeetingStatus(mtg.id, 'Cancelled');
                                bump();
                                showToast('Meeting cancelled.', 'info');
                              }}
                              className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 9. PAYMENT HISTORY */}
            {activeSection === 'payments' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Payment History
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      One-time tutor onboarding fee records for{' '}
                      <span className="font-mono">{activeTutor.id}</span>. Monthly tuition is
                      collected directly from parents with zero commission.
                    </p>
                  </div>
                  {payments.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        exportToCsv(
                          `${activeTutor.id}-payments.csv`,
                          payments.map((p) => ({
                            PaymentID: p.id,
                            RegistrationID: p.registrationId,
                            AmountINR: p.amount,
                            Method: p.method,
                            Status: p.status,
                            Reference: p.razorpayPaymentId || p.utr || '',
                            Date: p.createdAt,
                          }))
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 self-start cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export CSV</span>
                    </button>
                  )}
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
                  {payments.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-600">
                      No payment records found for {activeTutor.id}.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                          <tr>
                            <th className="px-5 py-3.5">Payment ID</th>
                            <th className="px-5 py-3.5">Date</th>
                            <th className="px-5 py-3.5">Method / Ref</th>
                            <th className="px-5 py-3.5">Amount</th>
                            <th className="px-5 py-3.5">Status</th>
                            <th className="px-5 py-3.5 text-right">Receipt</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {payments.map((pay) => (
                            <tr key={pay.id} className="hover:bg-slate-50/70">
                              <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-900">
                                {pay.id}
                              </td>
                              <td className="px-5 py-4 text-xs text-slate-600 tabular-nums">
                                {formatDateShort(pay.createdAt)}
                              </td>
                              <td className="px-5 py-4 text-xs text-slate-700">
                                <span className="uppercase font-semibold">{pay.method}</span>
                                <span className="block font-mono text-slate-500">
                                  {pay.razorpayPaymentId || pay.utr || '—'}
                                </span>
                              </td>
                              <td className="px-5 py-4 font-semibold text-slate-900 tabular-nums">
                                {formatINR(pay.amount)}
                              </td>
                              <td className="px-5 py-4">
                                <StatusBadge status={pay.status} />
                              </td>
                              <td className="px-5 py-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => setReceiptPayment(pay)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold cursor-pointer"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                  <span>View Receipt</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 10. NOTIFICATIONS */}
            {activeSection === 'notifications' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">Notifications</h2>
                    <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
                      {unreadCount} unread alert{unreadCount === 1 ? '' : 's'} for{' '}
                      <span className="font-mono">{activeTutor.id}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setNotifFilter('all')}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                        notifFilter === 'all'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      All ({notifications.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifFilter('unread')}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                        notifFilter === 'unread'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Unread ({unreadCount})
                    </button>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          markAllNotificationsRead(activeTutor.id);
                          bump();
                          showToast('All notifications marked as read.', 'success');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                </div>

                {visibleNotifications.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
                    You are all caught up. No notifications to display.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visibleNotifications.map((item) => (
                      <div
                        key={item.id}
                        className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                          item.read
                            ? 'bg-white border-slate-200'
                            : 'bg-emerald-50/40 border-emerald-200'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-semibold text-emerald-700">{item.category}</span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-500 tabular-nums">
                              {formatDateShort(item.createdAt)}
                            </span>
                            {!item.read && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-semibold">
                                New
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                          <p className="text-sm text-slate-600">{item.message}</p>
                        </div>

                        {!item.read && (
                          <button
                            type="button"
                            onClick={() => {
                              markNotificationRead(item.id);
                              bump();
                            }}
                            className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shrink-0 self-start cursor-pointer"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 11. SUPPORT */}
            {activeSection === 'support' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleSupportSubmit}
                  className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
                >
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Tutor Support Desk
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Need help with document verification, nearby student leads, or demo visit
                      coordination? Send a message below.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="tSupMsg" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Your Message
                    </label>
                    <textarea
                      id="tSupMsg"
                      rows={4}
                      value={supportText}
                      onChange={(e) => setSupportText(e.target.value)}
                      placeholder="Describe your question about ID verification, matching areas, or demo schedules..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Submit Support Ticket
                  </button>

                  {supportTickets.length > 0 && (
                    <div className="pt-4 border-t border-slate-200 space-y-3">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Your Recent Tickets ({supportTickets.length})
                      </h3>
                      {supportTickets.map((t) => (
                        <div
                          key={t.id}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between text-slate-500">
                            <span className="font-mono font-semibold text-slate-700">{t.id}</span>
                            <span className="tabular-nums">{formatDateShort(t.createdAt)}</span>
                          </div>
                          <p className="text-slate-800">{t.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </form>

                <div className="space-y-4">
                  <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Coordinator Contact
                    </h3>
                    <a
                      href={whatsappHelpUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp Coordinator</span>
                    </a>
                    <div className="space-y-2.5 text-sm text-slate-700 pt-2 border-t border-slate-100">
                      <a
                        href={`tel:${CONFIG.phone}`}
                        className="flex items-center gap-2 hover:text-emerald-700"
                      >
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span className="font-mono">{CONFIG.phone}</span>
                      </a>
                      <a
                        href={`mailto:${CONFIG.email}`}
                        className="flex items-center gap-2 hover:text-emerald-700 break-all"
                      >
                        <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{CONFIG.email}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ReceiptModal
        payment={receiptPayment}
        area={activeTutor.area}
        pincode={activeTutor.pincode}
        onClose={() => setReceiptPayment(null)}
      />
    </div>
  );
}
