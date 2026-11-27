import { CONFIG } from '../config.js';
import type {
  ContactMessage,
  MatchProposalResponse,
  MatchRecord,
  MatchStatus,
  MeetingRecord,
  MeetingStatus,
  NotificationCategory,
  NotificationRecord,
  ParentRecord,
  PaymentRecord,
  PaymentStatus,
  ProposalStatus,
  StudyMaterial,
  TutorRecord,
} from '../types';

const KEYS = {
  SEEDED: 'vs_tuition_seeded_v1',
  DASHBOARD_SEEDED: 'vs_tuition_dashboard_seeded_v1',
  PARENTS: 'vs_tuition_parents',
  TUTORS: 'vs_tuition_tutors',
  PAYMENTS: 'vs_tuition_payments',
  MATCHES: 'vs_tuition_matches',
  PROPOSALS: 'vs_tuition_proposals',
  MEETINGS: 'vs_tuition_meetings',
  NOTIFICATIONS: 'vs_tuition_notifications',
  CUSTOM_MATERIALS: 'vs_tuition_custom_materials',
  CONTACT_MESSAGES: 'vs_tuition_contact_messages',
  UNLOCKED_ID: 'vs_tuition_unlocked_id',
  DRAFT_PARENT: 'vs_tuition_draft_parent',
  DRAFT_TUTOR: 'vs_tuition_draft_tutor',
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to persist to localStorage:', err);
  }
}

/**
 * Seeds realistic initial Bengaluru records on first run so the Admin dashboard,
 * Same-Location Matching, Success lookup, and Materials unlock can be explored immediately.
 * New registrations continue sequentially (PAR-0003, TUT-0003, etc.).
 */
export function ensureSeeded(): void {
  if (localStorage.getItem(KEYS.SEEDED)) return;

  const now = Date.now();
  const sampleParents: ParentRecord[] = [
    {
      id: 'PAR-0001',
      type: 'parent',
      parentName: 'Meenakshi Deshmukh',
      mobile: '9845011223',
      email: 'meenakshi.d@example.in',
      city: CONFIG.city,
      area: 'Koramangala 4th Block',
      pincode: '560034',
      address: '18, 5th Cross, Koramangala 4th Block, Bengaluru',
      landmark: 'Near Maharaja Signal',
      studentName: 'Aarav Deshmukh',
      studentAge: '14',
      studentClass: 'Class 9',
      board: 'CBSE',
      schoolName: 'National Public School',
      subjects: ['Mathematics', 'Science (Physics, Chemistry, Biology)'],
      batchSize: 1,
      specialNeeds: 'Needs stronger problem-solving confidence in geometry and numericals.',
      preferredTutorGender: 'Any',
      preferredDays: ['Mon', 'Wed', 'Fri', 'Sat'],
      preferredTimeSlot: 'Evening (4:00 PM – 7:30 PM)',
      sessionsPerWeek: 4,
      preferredStartDate: '2026-12-01',
      budgetRange: '₹6,000 – ₹9,000 / month',
      mode: 'Home Visit Only',
      additionalNotes: 'Quiet study room available at home.',
      feeAmount: CONFIG.parentFee,
      paymentMethod: 'razorpay',
      paymentStatus: 'Paid',
      razorpayPaymentId: 'demo_pay_1001',
      status: 'Verified',
      createdAt: new Date(now - 86400000 * 3).toISOString(),
    },
    {
      id: 'PAR-0002',
      type: 'parent',
      parentName: 'Rajeshwari Nair',
      mobile: '9845022334',
      email: 'rajeshwari.nair@example.in',
      city: CONFIG.city,
      area: 'Indiranagar',
      pincode: '560038',
      address: '204, Maple Residency, 12th Main, Indiranagar',
      landmark: 'Opposite Indiranagar Club',
      studentName: 'Diya Nair',
      studentAge: '16',
      studentClass: 'Class 11',
      board: 'ISC / ICSE',
      schoolName: 'Bishop Cotton Girls School',
      subjects: ['Physics', 'Mathematics'],
      batchSize: 1,
      specialNeeds: '',
      preferredTutorGender: 'Female',
      preferredDays: ['Tue', 'Thu', 'Sat'],
      preferredTimeSlot: 'Evening (4:00 PM – 7:30 PM)',
      sessionsPerWeek: 3,
      preferredStartDate: '2026-12-03',
      budgetRange: '₹9,000 – ₹12,000 / month',
      mode: 'Home Visit Only',
      additionalNotes: 'Preparing for Class 11 finals and JEE foundation.',
      feeAmount: CONFIG.parentFee,
      paymentMethod: 'upi',
      paymentStatus: 'Pending Verification',
      utr: '431890221459',
      status: 'Pending',
      createdAt: new Date(now - 86400000).toISOString(),
    },
  ];

  const sampleTutors: TutorRecord[] = [
    {
      id: 'TUT-0001',
      type: 'tutor',
      fullName: 'Ananya Kulkarni',
      dob: '1995-07-14',
      gender: 'Female',
      mobile: '9900112233',
      email: 'ananya.kulkarni@example.in',
      city: CONFIG.city,
      area: 'Koramangala 4th Block',
      pincode: '560034',
      address: '72, 1st Main, Koramangala 6th Block, Bengaluru',
      highestQualification: 'Post Graduate (M.A / M.Sc / M.Com / M.Tech)',
      specialization: 'M.Sc Physics & Mathematics',
      college: 'Christ University, Bengaluru',
      passingYear: '2018',
      experienceYears: 6,
      subjects: ['Mathematics', 'Science (Physics, Chemistry, Biology)', 'Physics'],
      classes: ['Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'],
      boards: ['CBSE', 'ICSE'],
      specialties: ['Olympiad Preparation'],
      bio: 'Former school lecturer with 6 years of one-on-one home tuition experience. Focuses on conceptual clarity, NCERT mastery, and weekly mock tests.',
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      availableTimeSlots: ['Evening (4:00 PM – 7:30 PM)', 'Morning (6:30 AM – 11:30 AM)'],
      preferredAreas: 'Koramangala, HSR Layout, Ejipura, BTM Layout',
      maxTravelDistanceKm: '6 km',
      ownTransport: 'Yes',
      expectedMonthlyFee: 7500,
      govtIdType: 'Aadhaar Card',
      govtIdMasked: 'XXXX-XXXX-8421',
      idDocumentFileName: 'ananya_aadhaar_verified.pdf',
      references: [
        { name: 'Prof. S. Subramanian', phone: '9880112299', relation: 'Former Head of Dept' },
        { name: 'Kavita Rao', phone: '9845123499', relation: 'Previous Parent Reference' },
      ],
      isVerified: true,
      feeAmount: CONFIG.tutorFee,
      paymentMethod: 'razorpay',
      paymentStatus: 'Paid',
      razorpayPaymentId: 'demo_pay_2001',
      status: 'Verified',
      createdAt: new Date(now - 86400000 * 4).toISOString(),
    },
    {
      id: 'TUT-0002',
      type: 'tutor',
      fullName: 'Vikramaditya Menon',
      dob: '1992-03-21',
      gender: 'Male',
      mobile: '9900445566',
      email: 'vikram.menon@example.in',
      city: CONFIG.city,
      area: 'Indiranagar',
      pincode: '560038',
      address: '15, 7th Cross, HAL 2nd Stage, Indiranagar',
      highestQualification: 'Graduate (B.A / B.Sc / B.Com / B.Tech)',
      specialization: 'B.Tech Mechanical Engineering',
      college: 'RV College of Engineering',
      passingYear: '2014',
      experienceYears: 8,
      subjects: ['Mathematics', 'Physics', 'Computer Science & Coding'],
      classes: ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'Competitive Exams (JEE / NEET / Olympiad)'],
      boards: ['CBSE', 'ICSE', 'IB'],
      specialties: ['Competitive Exams (JEE, NEET, UPSC, Banking)', 'Coding & Robotics'],
      bio: 'Engineering graduate mentoring Class 9–12 and JEE foundation students at their homes across Indiranagar and Ulsoor with structured study plans.',
      availableDays: ['Mon', 'Wed', 'Fri', 'Sat', 'Sun'],
      availableTimeSlots: ['Evening (4:00 PM – 7:30 PM)', 'Night (7:30 PM – 9:30 PM)'],
      preferredAreas: 'Indiranagar, Domlur, Ulsoor, CV Raman Nagar',
      maxTravelDistanceKm: '8 km',
      ownTransport: 'Yes',
      expectedMonthlyFee: 9500,
      govtIdType: 'PAN Card',
      govtIdMasked: 'XXXX-XXXX-491F',
      idDocumentFileName: 'vikram_pan_card.jpg',
      references: [
        { name: 'Raghavendra Bhat', phone: '9845678910', relation: 'Senior Colleague' },
        { name: 'Neha Kapoor', phone: '9880998877', relation: 'Parent Reference' },
      ],
      isVerified: true,
      feeAmount: CONFIG.tutorFee,
      paymentMethod: 'razorpay',
      paymentStatus: 'Paid',
      razorpayPaymentId: 'demo_pay_2002',
      status: 'Verified',
      createdAt: new Date(now - 86400000 * 2).toISOString(),
    },
  ];

  const samplePayments: PaymentRecord[] = [
    {
      id: 'PAY-0001',
      registrationId: 'PAR-0001',
      userType: 'parent',
      userName: 'Meenakshi Deshmukh',
      mobile: '9845011223',
      amount: CONFIG.parentFee,
      method: 'razorpay',
      status: 'Paid',
      razorpayPaymentId: 'demo_pay_1001',
      isDemo: true,
      createdAt: sampleParents[0].createdAt,
      verifiedAt: sampleParents[0].createdAt,
    },
    {
      id: 'PAY-0002',
      registrationId: 'PAR-0002',
      userType: 'parent',
      userName: 'Rajeshwari Nair',
      mobile: '9845022334',
      amount: CONFIG.parentFee,
      method: 'upi',
      status: 'Pending Verification',
      utr: '431890221459',
      createdAt: sampleParents[1].createdAt,
    },
    {
      id: 'PAY-0003',
      registrationId: 'TUT-0001',
      userType: 'tutor',
      userName: 'Ananya Kulkarni',
      mobile: '9900112233',
      amount: CONFIG.tutorFee,
      method: 'razorpay',
      status: 'Paid',
      razorpayPaymentId: 'demo_pay_2001',
      isDemo: true,
      createdAt: sampleTutors[0].createdAt,
      verifiedAt: sampleTutors[0].createdAt,
    },
    {
      id: 'PAY-0004',
      registrationId: 'TUT-0002',
      userType: 'tutor',
      userName: 'Vikramaditya Menon',
      mobile: '9900445566',
      amount: CONFIG.tutorFee,
      method: 'razorpay',
      status: 'Paid',
      razorpayPaymentId: 'demo_pay_2002',
      isDemo: true,
      createdAt: sampleTutors[1].createdAt,
      verifiedAt: sampleTutors[1].createdAt,
    },
  ];

  writeJSON(KEYS.PARENTS, sampleParents);
  writeJSON(KEYS.TUTORS, sampleTutors);
  writeJSON(KEYS.PAYMENTS, samplePayments);
  writeJSON(KEYS.MATCHES, []);
  localStorage.setItem(KEYS.SEEDED, '1');
  ensureDashboardSeeded();
}

export function ensureDashboardSeeded(): void {
  if (localStorage.getItem(KEYS.DASHBOARD_SEEDED)) return;

  const now = Date.now();
  const sampleProposals: MatchProposalResponse[] = [
    {
      id: 'PRP-0001',
      parentId: 'PAR-0001',
      tutorId: 'TUT-0001',
      parentDecision: 'Pending',
      tutorDecision: 'Accepted',
      proposedBy: 'system',
      notes: 'Same pincode (560034) · Matches Class 9 CBSE Maths & Science',
      updatedAt: new Date(now - 3600000 * 14).toISOString(),
    },
    {
      id: 'PRP-0002',
      parentId: 'PAR-0002',
      tutorId: 'TUT-0002',
      parentDecision: 'Pending',
      tutorDecision: 'Pending',
      proposedBy: 'system',
      notes: 'Same pincode (560038) · Matches Class 11 Physics & Mathematics',
      updatedAt: new Date(now - 3600000 * 8).toISOString(),
    },
  ];

  const upcomingDate = new Date(now + 86400000 * 2).toISOString().slice(0, 10);
  const pastDate = new Date(now - 86400000 * 2).toISOString().slice(0, 10);

  const sampleMeetings: MeetingRecord[] = [
    {
      id: 'MTG-0001',
      parentId: 'PAR-0001',
      tutorId: 'TUT-0001',
      title: '1-Hour In-Home Demo Class (Maths & Science)',
      meetingType: 'Home Demo Class',
      date: upcomingDate,
      timeSlot: 'Evening (4:00 PM – 7:30 PM)',
      location: 'Koramangala 4th Block (560034)',
      notes: 'Student brings Class 9 NCERT Maths & Science textbooks.',
      status: 'Scheduled',
      createdBy: 'admin',
      createdAt: new Date(now - 3600000 * 12).toISOString(),
    },
    {
      id: 'MTG-0002',
      parentId: 'PAR-0001',
      tutorId: 'TUT-0001',
      title: 'Syllabus Assessment & Study Plan Check-in',
      meetingType: 'Parent-Tutor Check-in',
      date: pastDate,
      timeSlot: 'Evening (4:00 PM – 7:30 PM)',
      location: 'Koramangala 4th Block (560034)',
      notes: 'Discussed geometry fundamentals and weekly practice schedule.',
      status: 'Completed',
      createdBy: 'parent',
      createdAt: new Date(now - 86400000 * 2).toISOString(),
    },
  ];

  const sampleNotifications: NotificationRecord[] = [
    {
      id: 'NTF-0001',
      targetId: 'PAR-0001',
      targetType: 'parent',
      title: 'New Match Proposal Available (TUT-0001)',
      message:
        'Ananya Kulkarni (M.Sc Physics & Maths, Koramangala 560034) is available for Class 9 CBSE home visits and has expressed interest.',
      category: 'Match',
      read: false,
      createdAt: new Date(now - 3600000 * 6).toISOString(),
    },
    {
      id: 'NTF-0002',
      targetId: 'PAR-0001',
      targetType: 'parent',
      title: 'In-Home Demo Scheduled',
      message: `Home Demo Class in Koramangala 4th Block is scheduled for ${upcomingDate} (Evening slot).`,
      category: 'Meeting',
      read: false,
      createdAt: new Date(now - 3600000 * 4).toISOString(),
    },
    {
      id: 'NTF-0003',
      targetId: 'PAR-0001',
      targetType: 'parent',
      title: 'Registration Fee Receipt Ready (PAY-0001)',
      message:
        'Your ₹499 one-time registration payment is verified. Study Materials Library is unlocked with ID PAR-0001.',
      category: 'Payment',
      read: true,
      createdAt: new Date(now - 86400000 * 3).toISOString(),
    },
    {
      id: 'NTF-0004',
      targetId: 'PAR-0002',
      targetType: 'parent',
      title: 'UPI Verification In Progress',
      message:
        'Your UTR 431890221459 for ₹499 is queued for admin confirmation. Tutor matching in Indiranagar (560038) has begun.',
      category: 'Payment',
      read: false,
      createdAt: new Date(now - 3600000 * 10).toISOString(),
    },
    {
      id: 'NTF-0005',
      targetId: 'TUT-0001',
      targetType: 'tutor',
      title: 'New Nearby Student Request (PAR-0001)',
      message:
        'Class 9 CBSE student in Koramangala 4th Block (560034) needs Maths & Science home tuition (4 sessions/week).',
      category: 'Match',
      read: false,
      createdAt: new Date(now - 3600000 * 5).toISOString(),
    },
    {
      id: 'NTF-0006',
      targetId: 'TUT-0001',
      targetType: 'tutor',
      title: 'Documents & References Verified',
      message:
        'Your Aadhaar Card and two references have been verified by the VidyaSetu team.',
      category: 'Verification',
      read: true,
      createdAt: new Date(now - 86400000 * 3).toISOString(),
    },
    {
      id: 'NTF-0007',
      targetId: 'TUT-0002',
      targetType: 'tutor',
      title: 'New Inquiry in Indiranagar (PAR-0002)',
      message:
        'Class 11 student in Indiranagar (560038) needs Physics & Mathematics home tuition.',
      category: 'Match',
      read: false,
      createdAt: new Date(now - 3600000 * 7).toISOString(),
    },
  ];

  writeJSON(KEYS.PROPOSALS, sampleProposals);
  writeJSON(KEYS.MEETINGS, sampleMeetings);
  writeJSON(KEYS.NOTIFICATIONS, sampleNotifications);
  localStorage.setItem(KEYS.DASHBOARD_SEEDED, '1');
}

// Parents
export function getParents(): ParentRecord[] {
  ensureSeeded();
  return readJSON<ParentRecord[]>(KEYS.PARENTS, []);
}

export function getParentById(id: string): ParentRecord | undefined {
  return getParents().find((p) => p.id.toUpperCase() === id.trim().toUpperCase());
}

export function generateNextParentId(): string {
  const list = getParents();
  const maxNum = list.reduce((max, item) => {
    const num = parseInt(item.id.replace('PAR-', ''), 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return `PAR-${String(maxNum + 1).padStart(4, '0')}`;
}

export function saveParent(record: ParentRecord): void {
  const list = getParents();
  list.unshift(record);
  writeJSON(KEYS.PARENTS, list);
}

export function updateParent(id: string, patch: Partial<ParentRecord>): void {
  const list = getParents().map((p) => (p.id === id ? { ...p, ...patch } : p));
  writeJSON(KEYS.PARENTS, list);
}

// Tutors
export function getTutors(): TutorRecord[] {
  ensureSeeded();
  return readJSON<TutorRecord[]>(KEYS.TUTORS, []);
}

export function getTutorById(id: string): TutorRecord | undefined {
  return getTutors().find((t) => t.id.toUpperCase() === id.trim().toUpperCase());
}

export function generateNextTutorId(): string {
  const list = getTutors();
  const maxNum = list.reduce((max, item) => {
    const num = parseInt(item.id.replace('TUT-', ''), 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return `TUT-${String(maxNum + 1).padStart(4, '0')}`;
}

export function saveTutor(record: TutorRecord): void {
  const list = getTutors();
  list.unshift(record);
  writeJSON(KEYS.TUTORS, list);
}

export function updateTutor(id: string, patch: Partial<TutorRecord>): void {
  const list = getTutors().map((t) => (t.id === id ? { ...t, ...patch } : t));
  writeJSON(KEYS.TUTORS, list);
}

// Duplicate Mobile Check across Parents & Tutors
export function findExistingMobile(mobile: string): { id: string; type: 'parent' | 'tutor' } | null {
  const clean = mobile.trim();
  const parent = getParents().find((p) => p.mobile === clean);
  if (parent) return { id: parent.id, type: 'parent' };
  const tutor = getTutors().find((t) => t.mobile === clean);
  if (tutor) return { id: tutor.id, type: 'tutor' };
  return null;
}

// Payments
export function getPayments(): PaymentRecord[] {
  ensureSeeded();
  return readJSON<PaymentRecord[]>(KEYS.PAYMENTS, []);
}

export function generateNextPaymentId(): string {
  const list = getPayments();
  const maxNum = list.reduce((max, item) => {
    const num = parseInt(item.id.replace('PAY-', ''), 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return `PAY-${String(maxNum + 1).padStart(4, '0')}`;
}

export function savePayment(payment: PaymentRecord): void {
  const list = getPayments();
  list.unshift(payment);
  writeJSON(KEYS.PAYMENTS, list);
}

export function updatePaymentStatus(registrationId: string, status: PaymentStatus): void {
  const now = new Date().toISOString();
  const payments = getPayments().map((pay) =>
    pay.registrationId === registrationId
      ? { ...pay, status, verifiedAt: status === 'Paid' ? now : pay.verifiedAt }
      : pay
  );
  writeJSON(KEYS.PAYMENTS, payments);

  if (registrationId.startsWith('PAR-')) {
    const current = getParentById(registrationId);
    updateParent(registrationId, {
      paymentStatus: status,
      status:
        status === 'Paid' && current?.status === 'Pending' ? 'Verified' : current?.status,
    });
  } else if (registrationId.startsWith('TUT-')) {
    const current = getTutorById(registrationId);
    updateTutor(registrationId, {
      paymentStatus: status,
      status:
        status === 'Paid' && current?.status === 'Pending' ? 'Verified' : current?.status,
    });
  }
}

// Matches
export function getMatches(): MatchRecord[] {
  ensureSeeded();
  return readJSON<MatchRecord[]>(KEYS.MATCHES, []);
}

export function generateNextMatchId(): string {
  const list = getMatches();
  const maxNum = list.reduce((max, item) => {
    const num = parseInt(item.id.replace('MCH-', ''), 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return `MCH-${String(maxNum + 1).padStart(4, '0')}`;
}

export function createMatch(parent: ParentRecord, tutor: TutorRecord, notes = ''): MatchRecord {
  const now = new Date().toISOString();
  const existing = getMatches().find(
    (m) => m.parentId === parent.id && m.tutorId === tutor.id && m.status !== 'Closed'
  );
  if (existing) return existing;

  const match: MatchRecord = {
    id: generateNextMatchId(),
    parentId: parent.id,
    tutorId: tutor.id,
    pincode: parent.pincode,
    area: parent.area,
    status: 'Matched',
    notes,
    createdAt: now,
    updatedAt: now,
  };
  const list = getMatches();
  list.unshift(match);
  writeJSON(KEYS.MATCHES, list);

  updateParent(parent.id, { status: 'Matched', matchedTutorId: tutor.id });
  updateTutor(tutor.id, { status: 'Matched' });

  addNotification({
    targetId: parent.id,
    targetType: 'parent',
    title: `Match Confirmed with ${tutor.fullName}`,
    message: `Match ${match.id} is confirmed for ${parent.area} (${parent.pincode}). Contact details are now unlocked.`,
    category: 'Match',
  });
  addNotification({
    targetId: tutor.id,
    targetType: 'tutor',
    title: `Match Confirmed with ${parent.parentName}`,
    message: `Match ${match.id} confirmed for ${parent.studentClass} in ${parent.area} (${parent.pincode}).`,
    category: 'Match',
  });

  return match;
}

export function updateMatchStatus(matchId: string, status: MatchStatus): void {
  const now = new Date().toISOString();
  let targetMatch: MatchRecord | undefined;
  const list = getMatches().map((m) => {
    if (m.id === matchId) {
      targetMatch = { ...m, status, updatedAt: now };
      return targetMatch;
    }
    return m;
  });
  writeJSON(KEYS.MATCHES, list);

  if (targetMatch) {
    updateParent(targetMatch.parentId, { status });
    updateTutor(targetMatch.tutorId, { status });
  }
}

export function getMatchForRegistration(registrationId: string): MatchRecord | undefined {
  const clean = registrationId.trim().toUpperCase();
  return getMatches().find(
    (m) =>
      (m.parentId.toUpperCase() === clean || m.tutorId.toUpperCase() === clean) &&
      m.status !== 'Closed'
  );
}

// Match Proposals & Candidate Matching
export function getProposalResponses(): MatchProposalResponse[] {
  ensureSeeded();
  ensureDashboardSeeded();
  return readJSON<MatchProposalResponse[]>(KEYS.PROPOSALS, []);
}

export function getProposalForPair(
  parentId: string,
  tutorId: string
): MatchProposalResponse | undefined {
  return getProposalResponses().find(
    (p) => p.parentId === parentId && p.tutorId === tutorId
  );
}

export function respondToProposal(params: {
  parentId: string;
  tutorId: string;
  actor: 'parent' | 'tutor';
  decision: ProposalStatus;
  notes?: string;
}): MatchProposalResponse {
  const { parentId, tutorId, actor, decision, notes } = params;
  const list = getProposalResponses();
  const now = new Date().toISOString();
  const idx = list.findIndex((p) => p.parentId === parentId && p.tutorId === tutorId);

  let updated: MatchProposalResponse;
  if (idx >= 0) {
    const existing = list[idx];
    updated = {
      ...existing,
      parentDecision: actor === 'parent' ? decision : existing.parentDecision,
      tutorDecision: actor === 'tutor' ? decision : existing.tutorDecision,
      notes: notes ?? existing.notes,
      updatedAt: now,
    };
    list[idx] = updated;
  } else {
    updated = {
      id: `PRP-${String(list.length + 1).padStart(4, '0')}`,
      parentId,
      tutorId,
      parentDecision: actor === 'parent' ? decision : 'Pending',
      tutorDecision: actor === 'tutor' ? decision : 'Pending',
      proposedBy: actor,
      notes,
      updatedAt: now,
    };
    list.unshift(updated);
  }

  const parent = getParentById(parentId);
  const tutor = getTutorById(tutorId);

  if (parent && tutor && decision === 'Accepted') {
    if (updated.parentDecision === 'Accepted' && updated.tutorDecision === 'Accepted') {
      const match = createMatch(parent, tutor, notes || 'Both parent and tutor accepted match proposal.');
      updated.matchId = match.id;
      if (idx >= 0) list[idx] = updated;
    } else if (actor === 'parent') {
      addNotification({
        targetId: tutor.id,
        targetType: 'tutor',
        title: `Parent Interested (${parent.id})`,
        message: `${parent.parentName} (${parent.area}, ${parent.pincode}) accepted your match proposal for ${parent.studentClass}.`,
        category: 'Match',
      });
    } else {
      addNotification({
        targetId: parent.id,
        targetType: 'parent',
        title: `Tutor Accepted Proposal (${tutor.id})`,
        message: `${tutor.fullName} (${tutor.area}) accepted your home tuition proposal. Accept to confirm the match.`,
        category: 'Match',
      });
    }
  }

  writeJSON(KEYS.PROPOSALS, list);
  return updated;
}

export interface ParentTutorMatchCandidate {
  tutor: TutorRecord;
  match?: MatchRecord;
  proposal?: MatchProposalResponse;
  samePincode: boolean;
  subjectOverlap: string[];
  score: number;
}

export function getCandidateTutorsForParent(parent: ParentRecord): ParentTutorMatchCandidate[] {
  const tutors = getTutors();
  const matches = getMatches().filter((m) => m.parentId === parent.id && m.status !== 'Closed');
  const proposals = getProposalResponses().filter((p) => p.parentId === parent.id);

  return tutors
    .map((tutor) => {
      const match = matches.find((m) => m.tutorId === tutor.id);
      const proposal = proposals.find((p) => p.tutorId === tutor.id);
      const samePincode = tutor.pincode.trim() === parent.pincode.trim();
      const subjectOverlap = parent.subjects.filter((s) => tutor.subjects.includes(s));
      const sameArea =
        tutor.area.toLowerCase().includes(parent.area.toLowerCase().split(' ')[0] || '') ||
        tutor.preferredAreas.toLowerCase().includes(parent.area.toLowerCase().split(' ')[0] || '');

      let score = subjectOverlap.length * 20;
      if (samePincode) score += 50;
      else if (sameArea) score += 30;
      if (tutor.classes.includes(parent.studentClass)) score += 20;
      if (tutor.boards.includes(parent.board)) score += 10;
      if (match) score += 100;

      return {
        tutor,
        match,
        proposal,
        samePincode,
        subjectOverlap,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);
}

export interface TutorParentMatchCandidate {
  parent: ParentRecord;
  match?: MatchRecord;
  proposal?: MatchProposalResponse;
  samePincode: boolean;
  subjectOverlap: string[];
  score: number;
}

export function getCandidateParentsForTutor(tutor: TutorRecord): TutorParentMatchCandidate[] {
  const parents = getParents();
  const matches = getMatches().filter((m) => m.tutorId === tutor.id && m.status !== 'Closed');
  const proposals = getProposalResponses().filter((p) => p.tutorId === tutor.id);

  return parents
    .map((parent) => {
      const match = matches.find((m) => m.parentId === parent.id);
      const proposal = proposals.find((p) => p.parentId === parent.id);
      const samePincode = parent.pincode.trim() === tutor.pincode.trim();
      const subjectOverlap = parent.subjects.filter((s) => tutor.subjects.includes(s));
      const areaKeyword = parent.area.toLowerCase().split(' ')[0] || '';
      const areaMatch =
        tutor.area.toLowerCase().includes(areaKeyword) ||
        tutor.preferredAreas.toLowerCase().includes(areaKeyword);

      let score = subjectOverlap.length * 20;
      if (samePincode) score += 50;
      else if (areaMatch) score += 30;
      if (tutor.classes.includes(parent.studentClass)) score += 20;
      if (tutor.boards.includes(parent.board)) score += 10;
      if (match) score += 100;

      return {
        parent,
        match,
        proposal,
        samePincode,
        subjectOverlap,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);
}

// Meetings
export function getMeetings(): MeetingRecord[] {
  ensureSeeded();
  ensureDashboardSeeded();
  return readJSON<MeetingRecord[]>(KEYS.MEETINGS, []);
}

export function getMeetingsForParent(parentId: string): MeetingRecord[] {
  return getMeetings().filter((m) => m.parentId === parentId);
}

export function getMeetingsForTutor(tutorId: string): MeetingRecord[] {
  return getMeetings().filter((m) => m.tutorId === tutorId);
}

export function saveMeeting(
  input: Omit<MeetingRecord, 'id' | 'createdAt' | 'status'> & { status?: MeetingStatus }
): MeetingRecord {
  const list = getMeetings();
  const maxNum = list.reduce((max, item) => {
    const num = parseInt(item.id.replace('MTG-', ''), 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);

  const entry: MeetingRecord = {
    ...input,
    status: input.status || 'Scheduled',
    id: `MTG-${String(maxNum + 1).padStart(4, '0')}`,
    createdAt: new Date().toISOString(),
  };
  list.unshift(entry);
  writeJSON(KEYS.MEETINGS, list);

  if (entry.createdBy === 'parent') {
    addNotification({
      targetId: entry.tutorId,
      targetType: 'tutor',
      title: `New ${entry.meetingType} Scheduled`,
      message: `${entry.title} on ${entry.date} (${entry.timeSlot}) at ${entry.location}.`,
      category: 'Meeting',
    });
  } else if (entry.createdBy === 'tutor') {
    addNotification({
      targetId: entry.parentId,
      targetType: 'parent',
      title: `Tutor Proposed ${entry.meetingType}`,
      message: `${entry.title} on ${entry.date} (${entry.timeSlot}) at ${entry.location}.`,
      category: 'Meeting',
    });
  }

  return entry;
}

export function updateMeetingStatus(meetingId: string, status: MeetingStatus): void {
  const list = getMeetings().map((m) => (m.id === meetingId ? { ...m, status } : m));
  writeJSON(KEYS.MEETINGS, list);
}

// Notifications
export function getNotifications(): NotificationRecord[] {
  ensureSeeded();
  ensureDashboardSeeded();
  return readJSON<NotificationRecord[]>(KEYS.NOTIFICATIONS, []);
}

export function getNotificationsForTarget(targetId: string): NotificationRecord[] {
  const clean = targetId.trim().toUpperCase();
  return getNotifications().filter((n) => n.targetId.toUpperCase() === clean);
}

export function addNotification(input: {
  targetId: string;
  targetType: 'parent' | 'tutor';
  title: string;
  message: string;
  category: NotificationCategory;
}): NotificationRecord {
  const list = getNotifications();
  const maxNum = list.reduce((max, item) => {
    const num = parseInt(item.id.replace('NTF-', ''), 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);

  const entry: NotificationRecord = {
    ...input,
    id: `NTF-${String(maxNum + 1).padStart(4, '0')}`,
    read: false,
    createdAt: new Date().toISOString(),
  };
  list.unshift(entry);
  writeJSON(KEYS.NOTIFICATIONS, list);
  return entry;
}

export function markNotificationRead(notificationId: string): void {
  const list = getNotifications().map((n) =>
    n.id === notificationId ? { ...n, read: true } : n
  );
  writeJSON(KEYS.NOTIFICATIONS, list);
}

export function markAllNotificationsRead(targetId: string): void {
  const clean = targetId.trim().toUpperCase();
  const list = getNotifications().map((n) =>
    n.targetId.toUpperCase() === clean ? { ...n, read: true } : n
  );
  writeJSON(KEYS.NOTIFICATIONS, list);
}

// Materials & Unlock ID
export function getAllMaterials(): StudyMaterial[] {
  const custom = readJSON<StudyMaterial[]>(KEYS.CUSTOM_MATERIALS, []);
  return [...custom, ...(CONFIG.materials as StudyMaterial[])];
}

export function addCustomMaterial(material: Omit<StudyMaterial, 'id'>): StudyMaterial {
  const custom = readJSON<StudyMaterial[]>(KEYS.CUSTOM_MATERIALS, []);
  const allCount = getAllMaterials().length + 1;
  const entry: StudyMaterial = {
    ...material,
    id: `MAT-${String(allCount).padStart(3, '0')}`,
  };
  custom.unshift(entry);
  writeJSON(KEYS.CUSTOM_MATERIALS, custom);
  return entry;
}

export function getUnlockedRegistrationId(): string {
  return localStorage.getItem(KEYS.UNLOCKED_ID) || '';
}

export function setUnlockedRegistrationId(id: string): void {
  if (!id) {
    localStorage.removeItem(KEYS.UNLOCKED_ID);
  } else {
    localStorage.setItem(KEYS.UNLOCKED_ID, id.trim().toUpperCase());
  }
}

export function isRegistrationEligibleForMaterials(id: string): {
  valid: boolean;
  recordName?: string;
  reason?: string;
} {
  const clean = id.trim().toUpperCase();
  if (!clean) return { valid: false, reason: 'Please enter a registration ID.' };

  const parent = getParentById(clean);
  if (parent) {
    if (parent.paymentStatus === 'Paid' || parent.status === 'Verified' || parent.status === 'Matched' || parent.status === 'Active') {
      return { valid: true, recordName: parent.parentName };
    }
    return {
      valid: false,
      reason: `ID ${clean} payment status is "${parent.paymentStatus}". Downloads unlock once payment is Paid/Verified.`,
    };
  }

  const tutor = getTutorById(clean);
  if (tutor) {
    if (tutor.paymentStatus === 'Paid' || tutor.isVerified || tutor.status === 'Verified' || tutor.status === 'Matched' || tutor.status === 'Active') {
      return { valid: true, recordName: tutor.fullName };
    }
    return {
      valid: false,
      reason: `ID ${clean} payment status is "${tutor.paymentStatus}". Downloads unlock once payment is Paid/Verified.`,
    };
  }

  return { valid: false, reason: `No registration found matching ID "${clean}".` };
}

// Contact Messages
export function getContactMessages(): ContactMessage[] {
  return readJSON<ContactMessage[]>(KEYS.CONTACT_MESSAGES, []);
}

export function saveContactMessage(msg: Omit<ContactMessage, 'id' | 'createdAt'>): ContactMessage {
  const list = getContactMessages();
  const entry: ContactMessage = {
    ...msg,
    id: `MSG-${String(list.length + 1).padStart(4, '0')}`,
    createdAt: new Date().toISOString(),
  };
  list.unshift(entry);
  writeJSON(KEYS.CONTACT_MESSAGES, list);
  return entry;
}

// Drafts (survive page refresh)
export function saveDraft<T>(type: 'parent' | 'tutor', data: T): void {
  const key = type === 'parent' ? KEYS.DRAFT_PARENT : KEYS.DRAFT_TUTOR;
  writeJSON(key, data);
}

export function loadDraft<T>(type: 'parent' | 'tutor'): T | null {
  const key = type === 'parent' ? KEYS.DRAFT_PARENT : KEYS.DRAFT_TUTOR;
  return readJSON<T | null>(key, null);
}

export function clearDraft(type: 'parent' | 'tutor'): void {
  const key = type === 'parent' ? KEYS.DRAFT_PARENT : KEYS.DRAFT_TUTOR;
  localStorage.removeItem(key);
}
