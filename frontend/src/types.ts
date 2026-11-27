export type PaymentStatus = 'Paid' | 'Pending Verification' | 'Refunded';
export type PaymentMethod = 'razorpay' | 'upi';

export type RegistrationStatus =
  | 'Pending'
  | 'Verified'
  | 'Matched'
  | 'Demo Scheduled'
  | 'Active'
  | 'Closed';

export type MatchStatus =
  | 'Pending'
  | 'Matched'
  | 'Demo Scheduled'
  | 'Active'
  | 'Closed';

export interface ParentRecord {
  id: string;
  type: 'parent';
  // Step 1
  parentName: string;
  mobile: string;
  email: string;
  city: string;
  area: string;
  pincode: string;
  address: string;
  landmark: string;
  // Step 2
  studentName: string;
  studentAge: string;
  studentClass: string;
  board: string;
  schoolName: string;
  subjects: string[];
  batchSize: number;
  specialNeeds: string;
  // Step 3
  preferredTutorGender: 'Any' | 'Male' | 'Female';
  preferredDays: string[];
  preferredTimeSlot: string;
  sessionsPerWeek: number;
  preferredStartDate: string;
  budgetRange: string;
  mode: 'Home Visit Only';
  additionalNotes: string;
  // Payment & Meta
  feeAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  utr?: string;
  razorpayPaymentId?: string;
  status: RegistrationStatus;
  matchedTutorId?: string;
  createdAt: string;
}

export interface TutorReference {
  name: string;
  phone: string;
  relation: string;
}

export interface TutorRecord {
  id: string;
  type: 'tutor';
  // Step 1
  fullName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  email: string;
  city: string;
  area: string;
  pincode: string;
  address: string;
  profilePhoto?: string; // base64 <= 1MB
  // Step 2
  highestQualification: string;
  specialization: string;
  college: string;
  passingYear: string;
  experienceYears: number;
  subjects: string[];
  classes: string[];
  boards: string[];
  specialties: string[];
  bio: string;
  // Step 3
  availableDays: string[];
  availableTimeSlots: string[];
  preferredAreas: string;
  maxTravelDistanceKm: string;
  ownTransport: 'Yes' | 'No' | 'Public transport';
  expectedMonthlyFee: number;
  // Step 4
  govtIdType: string;
  govtIdMasked: string;
  idDocumentFileName: string;
  references: [TutorReference, TutorReference];
  isVerified: boolean;
  // Payment & Meta
  feeAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  utr?: string;
  razorpayPaymentId?: string;
  status: RegistrationStatus;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  registrationId: string;
  userType: 'parent' | 'tutor';
  userName: string;
  mobile: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  utr?: string;
  razorpayPaymentId?: string;
  isDemo?: boolean;
  createdAt: string;
  verifiedAt?: string;
}

export interface MatchRecord {
  id: string;
  parentId: string;
  tutorId: string;
  pincode: string;
  area: string;
  status: MatchStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  category: 'Books' | 'PYQ' | 'Notes' | 'Worksheets' | 'Sample Papers';
  className: string;
  subject: string;
  board: string;
  year: string;
  pages: number;
  fileUrl: string;
  description: string;
  previewTopics: string[];
}

export interface ContactMessage {
  id: string;
  name: string;
  mobile: string;
  email: string;
  role: 'Parent' | 'Tutor' | 'Other';
  area: string;
  message: string;
  createdAt: string;
}

export type ProposalStatus = 'Pending' | 'Accepted' | 'Declined';

export interface MatchProposalResponse {
  id: string;
  parentId: string;
  tutorId: string;
  parentDecision: ProposalStatus;
  tutorDecision: ProposalStatus;
  matchId?: string;
  proposedBy: 'system' | 'parent' | 'tutor' | 'admin';
  notes?: string;
  updatedAt: string;
}

export type MeetingType = 'Home Demo Class' | 'Parent-Tutor Check-in' | 'Regular Session';
export type MeetingStatus = 'Scheduled' | 'Completed' | 'Cancelled';

export interface MeetingRecord {
  id: string;
  parentId: string;
  tutorId: string;
  matchId?: string;
  title: string;
  meetingType: MeetingType;
  date: string;
  timeSlot: string;
  location: string;
  notes?: string;
  status: MeetingStatus;
  createdBy: 'parent' | 'tutor' | 'admin';
  createdAt: string;
}

export type NotificationCategory = 'Match' | 'Payment' | 'Meeting' | 'Verification' | 'System';

export interface NotificationRecord {
  id: string;
  targetId: string;
  targetType: 'parent' | 'tutor';
  title: string;
  message: string;
  category: NotificationCategory;
  read: boolean;
  createdAt: string;
}

