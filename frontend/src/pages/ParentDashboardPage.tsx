import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  GraduationCap,
  ClipboardList,
  Handshake,
  CalendarClock,
  Receipt,
  Bell,
  LifeBuoy,
  CheckCircle2,
  Clock,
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
  AlertCircle,
  Sparkles,
  FileText,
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
  ParentRecord,
  PaymentRecord,
} from '../types.js';
import {
  getCandidateTutorsForParent,
  getContactMessages,
  getMeetingsForParent,
  getNotificationsForTarget,
  getParentById,
  getParents,
  getPayments,
  markAllNotificationsRead,
  markNotificationRead,
  respondToProposal,
  saveContactMessage,
  saveMeeting,
  updateMeetingStatus,
  updateParent,
} from '../utils/storage.js';
import { exportToCsv } from '../utils/csv.js';
import {
  formatDateShort,
  formatINR,
  isValidEmail,
  isValidIndianMobile,
  isValidPincode,
} from '../utils/validation.js';

type ParentSectionId =
  | 'overview'
  | 'profile'
  | 'student'
  | 'requests'
  | 'proposals'
  | 'meetings'
  | 'payments'
  | 'notifications'
  | 'support';

const PARENT_NAV_ITEMS: Array<{
  id: ParentSectionId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'student', label: 'Student Details', icon: GraduationCap },
  { id: 'requests', label: 'Tuition Requests', icon: ClipboardList },
  { id: 'proposals', label: 'Match Proposals', icon: Handshake },
  { id: 'meetings', label: 'Meetings', icon: CalendarClock },
  { id: 'payments', label: 'Payments and Receipts', icon: Receipt },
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

export function ParentDashboardPage() {
  const { user, isAuthenticated, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [activeSection, setActiveSection] = useState<ParentSectionId>('overview');
  const [refreshTick, setRefreshTick] = useState(0);

  const allParents = useMemo(() => {
    void refreshTick;
    return getParents();
  }, [refreshTick]);

  const initialParentId = useMemo(() => {
    if (user?.linkedRegistrationId) {
      const linked = getParentById(user.linkedRegistrationId);
      if (linked) return linked.id;
    }
    if (user) {
      const byContact = allParents.find(
        (p) => p.mobile === user.mobile || p.email.toLowerCase() === user.email.toLowerCase()
      );
      if (byContact) return byContact.id;
    }
    return allParents[0]?.id || '';
  }, [user, allParents]);

  const [selectedParentId, setSelectedParentId] = useState(initialParentId);

  useEffect(() => {
    if (!selectedParentId && initialParentId) {
      setSelectedParentId(initialParentId);
    }
  }, [initialParentId, selectedParentId]);

  const activeParent: ParentRecord | undefined = useMemo(() => {
    void refreshTick;
    return allParents.find((p) => p.id === selectedParentId) || allParents[0];
  }, [allParents, selectedParentId, refreshTick]);

  // Derived data for active parent
  const candidates = useMemo(() => {
    void refreshTick;
    return activeParent ? getCandidateTutorsForParent(activeParent) : [];
  }, [activeParent, refreshTick]);

  const meetings: MeetingRecord[] = useMemo(() => {
    void refreshTick;
    return activeParent ? getMeetingsForParent(activeParent.id) : [];
  }, [activeParent, refreshTick]);

  const payments: PaymentRecord[] = useMemo(() => {
    void refreshTick;
    if (!activeParent) return [];
    return getPayments().filter((p) => p.registrationId === activeParent.id);
  }, [activeParent, refreshTick]);

  const notifications: NotificationRecord[] = useMemo(() => {
    void refreshTick;
    return activeParent ? getNotificationsForTarget(activeParent.id) : [];
  }, [activeParent, refreshTick]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Editable Profile State
  const [profileForm, setProfileForm] = useState({
    parentName: '',
    mobile: '',
    email: '',
    city: CONFIG.city,
    area: '',
    pincode: '',
    address: '',
    landmark: '',
  });

  // Editable Student State
  const [studentForm, setStudentForm] = useState({
    studentName: '',
    studentAge: '',
    studentClass: '',
    board: '',
    schoolName: '',
    batchSize: 1,
    subjects: [] as string[],
    specialNeeds: '',
  });

  // Editable Request State
  const [requestForm, setRequestForm] = useState({
    preferredTutorGender: 'Any' as 'Any' | 'Male' | 'Female',
    preferredDays: [] as string[],
    preferredTimeSlot: '',
    sessionsPerWeek: 3,
    preferredStartDate: '',
    budgetRange: '',
    additionalNotes: '',
  });

  useEffect(() => {
    if (!activeParent) return;
    setProfileForm({
      parentName: activeParent.parentName,
      mobile: activeParent.mobile,
      email: activeParent.email,
      city: activeParent.city,
      area: activeParent.area,
      pincode: activeParent.pincode,
      address: activeParent.address,
      landmark: activeParent.landmark,
    });
    setStudentForm({
      studentName: activeParent.studentName,
      studentAge: activeParent.studentAge,
      studentClass: activeParent.studentClass,
      board: activeParent.board,
      schoolName: activeParent.schoolName,
      batchSize: activeParent.batchSize,
      subjects: activeParent.subjects,
      specialNeeds: activeParent.specialNeeds,
    });
    setRequestForm({
      preferredTutorGender: activeParent.preferredTutorGender,
      preferredDays: activeParent.preferredDays,
      preferredTimeSlot: activeParent.preferredTimeSlot,
      sessionsPerWeek: activeParent.sessionsPerWeek,
      preferredStartDate: activeParent.preferredStartDate,
      budgetRange: activeParent.budgetRange,
      additionalNotes: activeParent.additionalNotes,
    });
  }, [activeParent]);

  // Meetings Filters & Schedule Form
  const [meetingFilter, setMeetingFilter] = useState<'All' | MeetingStatus>('All');
  const [showScheduleMeeting, setShowScheduleMeeting] = useState(false);
  const [newMeeting, setNewMeeting] = useState({
    tutorId: '',
    meetingType: 'Home Demo Class' as MeetingType,
    date: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
    timeSlot: CONFIG.timeSlots[2] || 'Evening (4:00 PM – 7:30 PM)',
    notes: '',
  });

  useEffect(() => {
    if (!newMeeting.tutorId && candidates.length > 0) {
      setNewMeeting((prev) => ({ ...prev, tutorId: candidates[0].tutor.id }));
    }
  }, [candidates, newMeeting.tutorId]);

  // Receipts Modal
  const [receiptPayment, setReceiptPayment] = useState<PaymentRecord | null>(null);

  // Notifications Filter
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');

  // Support Form
  const [supportText, setSupportText] = useState('');
  const supportTickets = useMemo(() => {
    void refreshTick;
    if (!activeParent) return [];
    return getContactMessages().filter(
      (m) =>
        m.mobile === activeParent.mobile ||
        m.email.toLowerCase() === activeParent.email.toLowerCase()
    );
  }, [activeParent, refreshTick]);

  const bump = () => setRefreshTick((t) => t + 1);

  if (!activeParent) {
    return (
      <div className="min-h-[calc(100vh-12rem)] bg-slate-50 py-14 px-4">
        <div className="max-w-xl mx-auto rounded-2xl bg-white border border-slate-200 p-8 text-center">
          <GraduationCap className="w-10 h-10 text-indigo-600 mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-slate-900">Parent Dashboard</h1>
          <p className="text-sm text-slate-600 mt-2">
            No parent home tuition registration was found yet. Complete your doorstep tuition
            request to unlock tutor proposals, demo meetings, and receipts.
          </p>
          <Link
            to="/parent"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Register as Parent</span>
          </Link>
        </div>
      </div>
    );
  }

  // Handlers
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profileForm.parentName.trim().length < 2) {
      showToast('Enter parent full name.', 'error');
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
    updateParent(activeParent.id, {
      parentName: profileForm.parentName.trim(),
      mobile: profileForm.mobile.trim(),
      email: profileForm.email.trim(),
      city: profileForm.city.trim(),
      area: profileForm.area.trim(),
      pincode: profileForm.pincode.trim(),
      address: profileForm.address.trim(),
      landmark: profileForm.landmark.trim(),
    });
    if (isAuthenticated && user) {
      try {
        await updateProfile({
          name: profileForm.parentName.trim(),
          mobile: profileForm.mobile.trim(),
          linkedRegistrationId: activeParent.id,
        });
      } catch {
        // Local profile still saved
      }
    }
    bump();
    showToast('Parent profile & home address saved.', 'success');
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.studentName.trim()) {
      showToast('Enter student name.', 'error');
      return;
    }
    if (studentForm.subjects.length === 0) {
      showToast('Select at least one subject.', 'error');
      return;
    }
    updateParent(activeParent.id, {
      studentName: studentForm.studentName.trim(),
      studentAge: studentForm.studentAge.trim(),
      studentClass: studentForm.studentClass,
      board: studentForm.board,
      schoolName: studentForm.schoolName.trim(),
      batchSize: Number(studentForm.batchSize) || 1,
      subjects: studentForm.subjects,
      specialNeeds: studentForm.specialNeeds.trim(),
    });
    bump();
    showToast('Student details updated.', 'success');
  };

  const handleSaveRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (requestForm.preferredDays.length === 0) {
      showToast('Select at least one preferred day.', 'error');
      return;
    }
    updateParent(activeParent.id, {
      preferredTutorGender: requestForm.preferredTutorGender,
      preferredDays: requestForm.preferredDays,
      preferredTimeSlot: requestForm.preferredTimeSlot,
      sessionsPerWeek: Number(requestForm.sessionsPerWeek) || 3,
      preferredStartDate: requestForm.preferredStartDate,
      budgetRange: requestForm.budgetRange,
      additionalNotes: requestForm.additionalNotes.trim(),
    });
    bump();
    showToast('Tuition request preferences updated.', 'success');
  };

  const toggleSubject = (sub: string) => {
    setStudentForm((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(sub)
        ? prev.subjects.filter((s) => s !== sub)
        : [...prev.subjects, sub],
    }));
  };

  const toggleDay = (day: string) => {
    setRequestForm((prev) => ({
      ...prev,
      preferredDays: prev.preferredDays.includes(day)
        ? prev.preferredDays.filter((d) => d !== day)
        : [...prev.preferredDays, day],
    }));
  };

  const handleProposalDecision = (tutorId: string, decision: 'Accepted' | 'Declined') => {
    const res = respondToProposal({
      parentId: activeParent.id,
      tutorId,
      actor: 'parent',
      decision,
    });
    bump();
    if (decision === 'Accepted') {
      showToast(
        res.matchId
          ? `Match confirmed (${res.matchId})! Tutor contact details unlocked.`
          : 'Interest sent to tutor. Contact details unlock once both sides accept.',
        'success'
      );
    } else {
      showToast('Proposal declined.', 'info');
    }
  };

  const handleScheduleMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    const tutor = candidates.find((c) => c.tutor.id === newMeeting.tutorId)?.tutor;
    if (!tutor) {
      showToast('Please select a tutor.', 'error');
      return;
    }
    if (!newMeeting.date) {
      showToast('Select a preferred date.', 'error');
      return;
    }
    saveMeeting({
      parentId: activeParent.id,
      tutorId: tutor.id,
      title: `${newMeeting.meetingType} with ${tutor.fullName}`,
      meetingType: newMeeting.meetingType,
      date: newMeeting.date,
      timeSlot: newMeeting.timeSlot,
      location: `${activeParent.area} (${activeParent.pincode})`,
      notes: newMeeting.notes.trim(),
      createdBy: 'parent',
    });
    setShowScheduleMeeting(false);
    setNewMeeting((prev) => ({ ...prev, notes: '' }));
    bump();
    showToast('In-home meeting scheduled.', 'success');
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (supportText.trim().length < 10) {
      showToast('Please describe your query (at least 10 characters).', 'error');
      return;
    }
    saveContactMessage({
      name: activeParent.parentName,
      mobile: activeParent.mobile,
      email: activeParent.email,
      role: 'Parent',
      area: `${activeParent.area} (${activeParent.pincode})`,
      message: `[${activeParent.id}] ${supportText.trim()}`,
    });
    setSupportText('');
    bump();
    showToast('Support request submitted. Coordinator will reach out shortly.', 'success');
  };

  const filteredMeetings =
    meetingFilter === 'All'
      ? meetings
      : meetings.filter((m) => m.status === meetingFilter);

  const visibleNotifications =
    notifFilter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  const upcomingMeeting = meetings.find((m) => m.status === 'Scheduled');
  const activeMatchCandidate = candidates.find((c) => Boolean(c.match));

  const whatsappHelpUrl = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(
    `Hello ${CONFIG.brandName}, I am Parent ${activeParent.parentName} (ID: ${activeParent.id}, ${activeParent.area} - ${activeParent.pincode}). I need assistance with my home tuition request.`
  )}`;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Workspace Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Home className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
                  Parent Dashboard
                </h1>
                <span className="font-mono text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                  {activeParent.id}
                </span>
                <StatusBadge status={activeParent.status} />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 truncate mt-0.5">
                {activeParent.parentName} · Student: {activeParent.studentName} ({activeParent.studentClass}) ·{' '}
                {activeParent.area}, <span className="font-mono">{activeParent.pincode}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {allParents.length > 1 && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                <span className="hidden sm:inline font-medium">Profile:</span>
                <select
                  value={activeParent.id}
                  onChange={(e) => setSelectedParentId(e.target.value)}
                  aria-label="Select parent profile"
                  className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  {allParents.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} · {p.parentName}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <Link
              to="/materials"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>Study Materials</span>
            </Link>
            <Link
              to="/parent"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Request</span>
            </Link>
          </div>
        </div>

        {/* Mobile / Tablet Section Switcher */}
        <div className="lg:hidden border-t border-slate-200 px-4 py-2.5 overflow-x-auto">
          <nav className="flex items-center gap-1.5 min-w-max" aria-label="Parent dashboard mobile sections">
            {PARENT_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.id === 'notifications' && unreadCount > 0 && (
                    <span
                      className={`ml-0.5 px-1.5 py-0.2 rounded-md text-[10px] font-mono ${
                        active ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-800'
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
                Parent Portal
              </p>
              <nav aria-label="Parent dashboard sidebar" className="space-y-1">
                {PARENT_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-indigo-50 text-indigo-700 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-indigo-600' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === 'notifications' && unreadCount > 0 && (
                        <span className="font-mono text-xs font-semibold px-1.5 py-0.5 rounded-md bg-indigo-600 text-white">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="mt-4 pt-3 border-t border-slate-200 px-3 pb-1 text-xs text-slate-500 space-y-1">
                <p className="font-semibold text-slate-700">100% Home Visits Only</p>
                <p>No online sessions. Direct doorstep tutoring in {activeParent.city}.</p>
              </div>
            </div>
          </aside>

          {/* Section Content Area */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* 1. OVERVIEW */}
            {activeSection === 'overview' && (
              <div className="space-y-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="rounded-2xl bg-white border border-slate-200 p-5">
                    <p className="text-xs font-medium text-slate-500">Request Status</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-bold text-slate-900">
                        {activeParent.status}
                      </span>
                      <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Payment: <span className="font-semibold">{activeParent.paymentStatus}</span>
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-5">
                    <p className="text-xs font-medium text-slate-500">Tutor Proposals</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                        {candidates.length}
                      </span>
                      <Handshake className="w-5 h-5 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {candidates.filter((c) => c.samePincode).length} in pincode{' '}
                      <span className="font-mono">{activeParent.pincode}</span>
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-5">
                    <p className="text-xs font-medium text-slate-500">Scheduled Meetings</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                        {meetings.filter((m) => m.status === 'Scheduled').length}
                      </span>
                      <CalendarClock className="w-5 h-5 text-indigo-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {meetings.filter((m) => m.status === 'Completed').length} completed
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-5">
                    <p className="text-xs font-medium text-slate-500">Unread Alerts</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                        {unreadCount}
                      </span>
                      <Bell className="w-5 h-5 text-amber-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      Fee: {formatINR(activeParent.feeAmount)} ({activeParent.paymentMethod})
                    </p>
                  </div>
                </div>

                {/* Active Tuition & Upcoming Demo Split */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-base font-bold text-slate-900">
                        Active Tuition Summary
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveSection('student')}
                        className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                      >
                        Edit Student
                      </button>
                    </div>
                    <dl className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <dt className="text-xs text-slate-500">Student</dt>
                        <dd className="font-semibold text-slate-900 mt-0.5">
                          {activeParent.studentName}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Class & Board</dt>
                        <dd className="font-semibold text-slate-900 mt-0.5">
                          {activeParent.studentClass} · {activeParent.board}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-xs text-slate-500">Subjects</dt>
                        <dd className="font-medium text-slate-800 mt-0.5">
                          {activeParent.subjects.join(' · ')}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Schedule</dt>
                        <dd className="text-slate-800 mt-0.5">
                          {activeParent.sessionsPerWeek} days/wk · {activeParent.preferredTimeSlot}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Budget Range</dt>
                        <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                          {activeParent.budgetRange}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-base font-bold text-slate-900">
                        Next In-Home Meeting
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveSection('meetings')}
                        className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                      >
                        Manage All
                      </button>
                    </div>

                    {upcomingMeeting ? (
                      <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-indigo-800">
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
                          <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span>{upcomingMeeting.location}</span>
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center space-y-2">
                        <p className="text-sm text-slate-600">
                          No upcoming home demo scheduled yet.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSection('meetings');
                            setShowScheduleMeeting(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Schedule Home Demo</span>
                        </button>
                      </div>
                    )}

                    {activeMatchCandidate && (
                      <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-3 text-xs">
                        <span className="text-slate-600">
                          Matched Tutor:{' '}
                          <strong className="text-slate-900">
                            {activeMatchCandidate.tutor.fullName}
                          </strong>
                        </span>
                        <span className="font-mono font-semibold text-emerald-700">
                          {activeMatchCandidate.tutor.mobile}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Notifications */}
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Recent Activity & Notifications
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection('notifications')}
                      className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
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
                                <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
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
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">My Profile</h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Keep your contact details and home visit address up to date for same-pincode
                    tutor matching.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pName" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Parent / Guardian Name
                    </label>
                    <input
                      id="pName"
                      type="text"
                      value={profileForm.parentName}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, parentName: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="pMobile" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      id="pMobile"
                      type="tel"
                      maxLength={10}
                      value={profileForm.mobile}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '') }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="pEmail" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="pEmail"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="pCity" className="block text-sm font-medium text-slate-800 mb-1.5">
                      City
                    </label>
                    <input
                      id="pCity"
                      type="text"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="pArea" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Area / Locality
                    </label>
                    <input
                      id="pArea"
                      type="text"
                      value={profileForm.area}
                      onChange={(e) => setProfileForm((p) => ({ ...p, area: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="pPin" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Pincode (6 digits)
                    </label>
                    <input
                      id="pPin"
                      type="text"
                      maxLength={6}
                      value={profileForm.pincode}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          pincode: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="pAddr" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Full Home Address (shared only with confirmed tutor match)
                    </label>
                    <textarea
                      id="pAddr"
                      rows={2}
                      value={profileForm.address}
                      onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="pLand" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Nearby Landmark
                    </label>
                    <input
                      id="pLand"
                      type="text"
                      value={profileForm.landmark}
                      onChange={(e) => setProfileForm((p) => ({ ...p, landmark: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Save Profile
                  </button>
                </div>
              </form>
            )}

            {/* 3. STUDENT DETAILS */}
            {activeSection === 'student' && (
              <form
                onSubmit={handleSaveStudent}
                className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6"
              >
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">Student Details</h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Update student grade, school board, subjects required, and learning goals.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="stName" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Student Name
                    </label>
                    <input
                      id="stName"
                      type="text"
                      value={studentForm.studentName}
                      onChange={(e) =>
                        setStudentForm((s) => ({ ...s, studentName: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="stAge" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Student Age
                    </label>
                    <input
                      id="stAge"
                      type="text"
                      value={studentForm.studentAge}
                      onChange={(e) =>
                        setStudentForm((s) => ({ ...s, studentAge: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="stClass" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Class / Grade
                    </label>
                    <select
                      id="stClass"
                      value={studentForm.studentClass}
                      onChange={(e) =>
                        setStudentForm((s) => ({ ...s, studentClass: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      {CONFIG.classes.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="stBoard" className="block text-sm font-medium text-slate-800 mb-1.5">
                      School Board
                    </label>
                    <select
                      id="stBoard"
                      value={studentForm.board}
                      onChange={(e) => setStudentForm((s) => ({ ...s, board: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      {CONFIG.boards.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="stSchool" className="block text-sm font-medium text-slate-800 mb-1.5">
                      School Name
                    </label>
                    <input
                      id="stSchool"
                      type="text"
                      value={studentForm.schoolName}
                      onChange={(e) =>
                        setStudentForm((s) => ({ ...s, schoolName: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="stBatch" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Number of Students at Home
                    </label>
                    <input
                      id="stBatch"
                      type="number"
                      min={1}
                      max={4}
                      value={studentForm.batchSize}
                      onChange={(e) =>
                        setStudentForm((s) => ({ ...s, batchSize: Number(e.target.value) }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Subjects Required ({studentForm.subjects.length} selected)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CONFIG.subjects.map((sub) => {
                      const checked = studentForm.subjects.includes(sub);
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => toggleSubject(sub)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                            checked
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-800 font-semibold'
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
                  <label htmlFor="stNeeds" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Learning Focus / Special Needs
                  </label>
                  <textarea
                    id="stNeeds"
                    rows={3}
                    value={studentForm.specialNeeds}
                    onChange={(e) =>
                      setStudentForm((s) => ({ ...s, specialNeeds: e.target.value }))
                    }
                    placeholder="e.g., Concept clarity in Algebra, weekly chapter tests..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Save Student Details
                  </button>
                </div>
              </form>
            )}

            {/* 4. TUITION REQUESTS */}
            {activeSection === 'requests' && (
              <form
                onSubmit={handleSaveRequest}
                className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Tuition Requests & Schedule
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Request ID <span className="font-mono font-semibold">{activeParent.id}</span> ·
                      Created {formatDateShort(activeParent.createdAt)}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 self-start">
                    <Home className="w-3.5 h-3.5 text-amber-700" />
                    <span>Home Visit Only (Locked)</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reqGender" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Preferred Tutor Gender
                    </label>
                    <select
                      id="reqGender"
                      value={requestForm.preferredTutorGender}
                      onChange={(e) =>
                        setRequestForm((r) => ({
                          ...r,
                          preferredTutorGender: e.target.value as 'Any' | 'Male' | 'Female',
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      <option value="Any">Any</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="reqSlot" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Preferred Time Slot
                    </label>
                    <select
                      id="reqSlot"
                      value={requestForm.preferredTimeSlot}
                      onChange={(e) =>
                        setRequestForm((r) => ({ ...r, preferredTimeSlot: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      {CONFIG.timeSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="reqSessions" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Sessions Per Week
                    </label>
                    <input
                      id="reqSessions"
                      type="number"
                      min={1}
                      max={7}
                      value={requestForm.sessionsPerWeek}
                      onChange={(e) =>
                        setRequestForm((r) => ({ ...r, sessionsPerWeek: Number(e.target.value) }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>

                  <div>
                    <label htmlFor="reqBudget" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Monthly Tuition Budget
                    </label>
                    <select
                      id="reqBudget"
                      value={requestForm.budgetRange}
                      onChange={(e) =>
                        setRequestForm((r) => ({ ...r, budgetRange: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      {CONFIG.budgetRanges.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="reqDate" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Preferred Start Date
                    </label>
                    <input
                      id="reqDate"
                      type="date"
                      value={requestForm.preferredStartDate}
                      onChange={(e) =>
                        setRequestForm((r) => ({ ...r, preferredStartDate: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    Preferred Days
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CONFIG.daysOfWeek.map((day) => {
                      const active = requestForm.preferredDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(day)}
                          className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                            active
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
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
                  <label htmlFor="reqNotes" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Additional Instructions for Tutor
                  </label>
                  <textarea
                    id="reqNotes"
                    rows={3}
                    value={requestForm.additionalNotes}
                    onChange={(e) =>
                      setRequestForm((r) => ({ ...r, additionalNotes: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to="/parent"
                    className="text-sm font-semibold text-indigo-600 hover:underline"
                  >
                    + Submit Another Student Request
                  </Link>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Update Tuition Request
                  </button>
                </div>
              </form>
            )}

            {/* 5. MATCH PROPOSALS */}
            {activeSection === 'proposals' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Match Proposals Near {activeParent.area} ({activeParent.pincode})
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Verified tutors ranked by pincode proximity and subject overlap. Phone numbers
                    unlock automatically once both sides accept a proposal or admin confirms a match.
                  </p>
                </div>

                {candidates.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
                    No tutors registered in your locality yet. Our coordinator is actively matching
                    your request.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {candidates.map(({ tutor, match, proposal, samePincode, subjectOverlap }) => {
                      const parentDecision = proposal?.parentDecision || 'Pending';
                      const tutorDecision = proposal?.tutorDecision || 'Pending';
                      const contactUnlocked = Boolean(
                        match || (parentDecision === 'Accepted' && tutorDecision === 'Accepted')
                      );

                      return (
                        <div
                          key={tutor.id}
                          className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-display text-base font-bold text-slate-900">
                                  {tutor.fullName}
                                </h3>
                                <span className="font-mono text-xs text-slate-500">{tutor.id}</span>
                                {samePincode && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                                    <Sparkles className="w-3 h-3" /> Same Pincode
                                  </span>
                                )}
                                {tutor.isVerified && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-semibold">
                                    ID Verified
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-slate-600 mt-1">
                                {tutor.highestQualification} · {tutor.specialization} ·{' '}
                                <span className="tabular-nums">{tutor.experienceYears} yrs exp</span>
                              </p>
                              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                <span>
                                  {tutor.area} ({tutor.pincode}) · Travels up to{' '}
                                  {tutor.maxTravelDistanceKm}
                                </span>
                              </p>
                            </div>

                            <div className="text-left sm:text-right shrink-0">
                              <p className="text-xs text-slate-500">Expected Monthly Fee</p>
                              <p className="font-display text-lg font-bold text-slate-900 tabular-nums">
                                {formatINR(tutor.expectedMonthlyFee)}/mo
                              </p>
                              <div className="mt-1">
                                {match ? (
                                  <StatusBadge status={match.status} />
                                ) : (
                                  <StatusBadge status={parentDecision} />
                                )}
                              </div>
                            </div>
                          </div>

                          <p className="text-sm text-slate-700 leading-relaxed">{tutor.bio}</p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 rounded-xl border border-slate-200 p-3.5">
                            <div>
                              <span className="text-slate-500">Matching Subjects:</span>{' '}
                              <span className="font-semibold text-slate-900">
                                {subjectOverlap.length > 0
                                  ? subjectOverlap.join(', ')
                                  : tutor.subjects.slice(0, 3).join(', ')}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500">Availability:</span>{' '}
                              <span className="font-semibold text-slate-900">
                                {tutor.availableDays.join(', ')} · {tutor.availableTimeSlots[0]}
                              </span>
                            </div>
                          </div>

                          {/* Contact privacy vs reveal */}
                          {contactUnlocked ? (
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                              <div>
                                <p className="text-xs font-semibold text-emerald-800">
                                  Confirmed Match Contact Unlocked {match ? `(${match.id})` : ''}
                                </p>
                                <p className="font-mono font-bold text-emerald-950 mt-0.5">
                                  {tutor.mobile} · {tutor.email}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewMeeting((prev) => ({ ...prev, tutorId: tutor.id }));
                                  setActiveSection('meetings');
                                  setShowScheduleMeeting(true);
                                }}
                                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                              >
                                Schedule Home Demo
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <Lock className="w-3.5 h-3.5 text-slate-400" />
                                <span>
                                  Tutor decision: <strong>{tutorDecision}</strong> · Your response:{' '}
                                  <strong>{parentDecision}</strong>
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                {parentDecision !== 'Declined' && (
                                  <button
                                    type="button"
                                    onClick={() => handleProposalDecision(tutor.id, 'Declined')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Decline</span>
                                  </button>
                                )}
                                {parentDecision !== 'Accepted' && (
                                  <button
                                    type="button"
                                    onClick={() => handleProposalDecision(tutor.id, 'Accepted')}
                                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Accept Proposal</span>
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

            {/* 6. MEETINGS */}
            {activeSection === 'meetings' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      In-Home Demo & Check-in Meetings
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Coordinate 1-hour doorstep demo classes and progress check-ins at{' '}
                      {activeParent.area}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowScheduleMeeting((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold self-start cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{showScheduleMeeting ? 'Close Form' : 'Schedule Meeting'}</span>
                  </button>
                </div>

                {showScheduleMeeting && (
                  <form
                    onSubmit={handleScheduleMeeting}
                    className="rounded-2xl bg-white border border-indigo-200 p-6 space-y-4"
                  >
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Schedule In-Home Meeting
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="mTutor" className="block text-xs font-semibold text-slate-700 mb-1">
                          Select Tutor
                        </label>
                        <select
                          id="mTutor"
                          value={newMeeting.tutorId}
                          onChange={(e) =>
                            setNewMeeting((m) => ({ ...m, tutorId: e.target.value }))
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        >
                          {candidates.map((c) => (
                            <option key={c.tutor.id} value={c.tutor.id}>
                              {c.tutor.fullName} ({c.tutor.id} · {c.tutor.area})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="mType" className="block text-xs font-semibold text-slate-700 mb-1">
                          Meeting Type
                        </label>
                        <select
                          id="mType"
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
                        <label htmlFor="mDate" className="block text-xs font-semibold text-slate-700 mb-1">
                          Date
                        </label>
                        <input
                          id="mDate"
                          type="date"
                          value={newMeeting.date}
                          onChange={(e) => setNewMeeting((m) => ({ ...m, date: e.target.value }))}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label htmlFor="mSlot" className="block text-xs font-semibold text-slate-700 mb-1">
                          Time Slot
                        </label>
                        <select
                          id="mSlot"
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
                        <label htmlFor="mNotes" className="block text-xs font-semibold text-slate-700 mb-1">
                          Notes / Topics for Demo
                        </label>
                        <input
                          id="mNotes"
                          type="text"
                          value={newMeeting.notes}
                          onChange={(e) => setNewMeeting((m) => ({ ...m, notes: e.target.value }))}
                          placeholder="e.g., Cover NCERT Chapter 4 Quadratics during demo"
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
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm Schedule
                      </button>
                    </div>
                  </form>
                )}

                {/* Filter Tabs */}
                <div className="flex flex-wrap gap-2">
                  {(['All', 'Scheduled', 'Completed', 'Cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setMeetingFilter(status)}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                        meetingFilter === status
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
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
                            <span className="text-xs font-semibold text-indigo-700">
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

            {/* 7. PAYMENTS AND RECEIPTS */}
            {activeSection === 'payments' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Payments and Receipts
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      One-time registration fee records and printable GST-free receipts for{' '}
                      <span className="font-mono">{activeParent.id}</span>.
                    </p>
                  </div>
                  {payments.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        exportToCsv(
                          `${activeParent.id}-payments.csv`,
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
                      No payment records found for {activeParent.id}.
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
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-semibold cursor-pointer"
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

            {/* 8. NOTIFICATIONS */}
            {activeSection === 'notifications' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">Notifications</h2>
                    <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
                      {unreadCount} unread alert{unreadCount === 1 ? '' : 's'} for{' '}
                      <span className="font-mono">{activeParent.id}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setNotifFilter('all')}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                        notifFilter === 'all'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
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
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Unread ({unreadCount})
                    </button>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          markAllNotificationsRead(activeParent.id);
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
                            : 'bg-indigo-50/40 border-indigo-200'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-semibold text-indigo-700">{item.category}</span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-500 tabular-nums">
                              {formatDateShort(item.createdAt)}
                            </span>
                            {!item.read && (
                              <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-semibold">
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

            {/* 9. SUPPORT */}
            {activeSection === 'support' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleSupportSubmit}
                  className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
                >
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Parent Coordinator Support
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Need a tutor replacement, demo rescheduling, or billing help? Message our local{' '}
                      {activeParent.city} desk.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="supMsg" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Describe Your Request
                    </label>
                    <textarea
                      id="supMsg"
                      rows={4}
                      value={supportText}
                      onChange={(e) => setSupportText(e.target.value)}
                      placeholder="Share details regarding tutor matching, demo timing, or payment UTR verification..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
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
                      Direct Channels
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
                        className="flex items-center gap-2 hover:text-indigo-600"
                      >
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span className="font-mono">{CONFIG.phone}</span>
                      </a>
                      <a
                        href={`mailto:${CONFIG.email}`}
                        className="flex items-center gap-2 hover:text-indigo-600 break-all"
                      >
                        <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{CONFIG.email}</span>
                      </a>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-xs text-amber-950 space-y-1.5">
                    <p className="font-bold flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>48-Hour Match Guarantee</span>
                    </p>
                    <p>
                      Under our Refund Policy, if no suitable home tutor is proposed within 48 hours
                      of payment verification, you can request a 100% registration refund here.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ReceiptModal
        payment={receiptPayment}
        area={activeParent.area}
        pincode={activeParent.pincode}
        onClose={() => setReceiptPayment(null)}
      />
    </div>
  );
}
