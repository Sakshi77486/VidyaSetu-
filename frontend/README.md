# VidyaSetu Home Tuition

A responsive multi-page React + Tailwind CSS web application for an **in-person, doorstep-only home tuition business** (`Home Visits Only` — tutors travel physically to the student's home, no online classes).

## Key Features

- **Home Page (`/`)**: Hero with clear **Parent** and **Tutor** registration choice cards, 4-step How It Works, Why Choose Us, Subjects & Classes (Nursery–Class 12 & Competitive), Study Materials preview, Testimonials, and FAQ accordion.
- **Parent Registration (`/parent`)**: 4-step validated form (`Parent Details → Student Details → Tuition Requirements → Agreement & Payment`) with auto-saved `localStorage` drafts, Indian 10-digit mobile & 6-digit pincode validation, duplicate mobile guard, Razorpay Demo/Test checkout, and Direct UPI + UTR flow (`PAR-XXXX`).
- **Tutor Registration (`/tutor`)**: 5-step emerald-themed form (`Personal Details → Qualifications & Experience → Availability & Areas → Verification & Agreement → Payment`) with profile photo upload (max 1 MB), masked Government ID display (`XXXX-XXXX-1234`), two reference contacts, and payment (`TUT-XXXX`).
- **Same-Location Matching & Admin Dashboard (`/admin`)**: PIN-protected coordinator portal with KPI summary cards, Parents/Tutors/Payments/Matching/Materials tabs, UTR payment verification, tutor verification, side-by-side pincode/area match creation, and CSV exports.
- **Study Materials Library (`/materials`)**: Category tabs (`Books`, `PYQ`, `Notes`, `Worksheets`, `Sample Papers`), filters (Class, Subject, Board, Search), topic preview modal, and Registration ID download unlock.
- **Success & Match Lookup (`/success?id=...`)**: Shows registration status, tailored next steps, pre-filled WhatsApp support link, and reveals matched counterpart contact details only after admin confirmation.

---

## Customizing `src/config.js`

All business details live in a single file: **`src/config.js`**. Edit the `CONFIG` object to customize your site without touching any React components:

1. **Brand Name & City**:
   - `brandName`: Your business name (e.g., `"VidyaSetu Home Tuition"`).
   - `city`: Primary city served (e.g., `"Bengaluru"`).
   - `popularAreas`: Array of `{ name, pincode }` displayed on the Contact coverage map.

2. **Registration Fees (INR)**:
   - `parentFee`: One-time parent registration fee (default `499`).
   - `tutorFee`: One-time tutor registration fee (default `299`).
   - `gstPercent`: Set to `0` for GST-inclusive pricing, or `18` to display a separate GST line item.

3. **Phone, WhatsApp, Email & UPI ID**:
   - `phone`: Display phone number (e.g., `"+91 98765 43210"`).
   - `whatsapp`: Digits only with country code (e.g., `"919876543210"`).
   - `email`: Support email address.
   - `upiId` & `upiMerchantName`: Used to generate the UPI QR code and copyable ID on payment steps.

4. **Razorpay Key**:
   - `razorpayKey`: Replace `"rzp_test_XXXX"` with your live/test Razorpay Key ID (e.g., `"rzp_test_1DP5mmOlF5G5ag"`). When left as `"rzp_test_XXXX"`, the app runs in **Demo Mode** (simulates a 2-second checkout without charging real money).
   - *Production reminder*: Always create orders and verify Razorpay payment signatures/webhooks on a secure backend server.

5. **Admin PIN**:
   - `adminPin`: Change `"1234"` to a secure PIN for accessing `/admin`.

6. **Subjects, Classes, Boards & Materials**:
   - Edit `subjects`, `classes`, `boards`, `specialties`, `budgetRanges`, and the `materials` array in `src/config.js`. Each material entry supports `id`, `title`, `category`, `className`, `subject`, `board`, `year`, `pages`, `fileUrl`, `description`, and `previewTopics`.

---

## Local Development

```bash
npm install
npm run dev
```



ule has a defined output and testing requirement.

Phase 1 — Project foundation
Start here
Module	Individual tasks	Completion criteria
01. Project audit	Folder structure, dependencies, routes, existing functionality, build errors	Reliable baseline
02. Frontend cleanup	Navbar, navigation, reusable components, responsive layout, demo data	Clean existing UI
03. Database design	Users, parents, tutors, requests, payments, matches, meetings, materials	Final database schema
04. Backend foundation	Express APIs, Prisma, PostgreSQL, validation, error handling	Backend connected to DB

Important: We will finalize the database relationships before building business APIs. Changing database relationships halfway through creates unnecessary rework.
Phase 2 — Authentication and registration
Module	Individual tasks	Completion criteria
05. Authentication	Signup, login, logout, password reset, sessions, role permissions	Secure authentication
06. Email verification	OTP generation, expiry, verification, resend limits	Working email verification
07. Parent registration	Parent details, student details, location, tuition requirements	Database-backed registration
08. Tutor registration	Qualifications, subjects, experience, documents, availability	Database-backed registration

Parent registration workflow
1. Parent fills registration form.
2. Email OTP verification.
3. Payment of ₹499.
4. Completes student and tuition details.
5. Submits tuition request.
6. Receives request ID and confirmation.

Tutor registration workflow
1. Tutor fills registration form.
2. Email OTP verification.
3. Payment of ₹299.
4. Completes qualifications and teaching preferences.
5. Uploads identity and qualification documents.
6. Admin verifies the tutor.

Phase 3 — Payments and dashboards
Module	Individual tasks	Completion criteria
09. Razorpay integration	Order creation, checkout, signature verification, webhooks, receipts, refunds	Verified payment records
10. Parent dashboard	Profile, requests, matches, meetings, notifications, receipts	Real parent data
11. Tutor dashboard	Profile, documents, availability, match proposals, meetings	Real tutor data
12. Admin dashboard	Parents, tutors, verification, requests, payments, permissions	Central management

The payment system must not trust a frontend success message. The backend must independently verify payments.
Phase 4 — Core business operations
Module	Individual tasks	Completion criteria
13. Matching system	Search eligible tutors, filters, admin approval, accept/reject, rematching	Complete matching workflow
14. Meeting management	Propose dates, confirmations, rescheduling, cancellations, reminders	Complete meeting workflow
15. Communication and materials	Email, WhatsApp, notification centre, educational resources	Complete communication and resource system


Phase	Work	Main outcome
1	Project restructuring and environment configuration	Clean frontend/backend boundaries
2	PostgreSQL schema and Prisma	Reliable persistent data
3	Authentication and authorization	Secure parent, tutor and admin accounts
4	Parent and tutor registration	Server-controlled registration
5	Razorpay integration	Verified payments and refunds
6	Admin dashboard and permissions	Controlled platform management
7	Tutor verification	Document review and approval
8	Tuition requests and matching	Admin-controlled matching
9	Acceptance and meeting coordination	Consent-based contact release
10	Study materials	Authorized downloads
11	Pan-India location management	Admin-managed states, cities and localities
12	Notifications and support	Email and WhatsApp workflows
13	Security and performance testing	Evidence-based release readiness
14	Production deployment	Monitoring, backups and scaling