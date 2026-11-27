/**
 * ============================================================================
 * CENTRAL BUSINESS CONFIGURATION FILE (src/config.js)
 * ============================================================================
 * Edit the values below to customize your Home Tuition business without
 * touching any application code.
 *
 * - brandName: Your tuition brand name (displayed in header, footer, receipts)
 * - city: The primary city/region you operate in
 * - parentFee / tutorFee: One-time registration fees in INR (₹)
 * - phone / whatsapp / email: Business contact details
 * - upiId: Your business UPI ID for direct UPI transfers
 * - razorpayKey: Replace "rzp_test_XXXX" with your live/test Razorpay Key ID.
 *   When left as "rzp_test_XXXX" (or blank), the app runs in Demo Mode.
 * - adminPin: 4+ digit PIN to unlock the /admin dashboard
 * - materials: Study materials shown in /materials library
 * ============================================================================
 */

export const CONFIG = {
  brandName: "VidyaSetu Home Tuition",
  shortBrand: "VidyaSetu",
  city: "Bengaluru",
  tagline: "100% In-Person Doorstep Home Tuition",
  foundedYear: 2024,

  // Registration Fees (One-Time, in INR)
  parentFee: 499,
  tutorFee: 299,
  gstPercent: 0, // Set to 18 if GST is charged separately; 0 means fee is inclusive

  // Contact & Payment Details
  phone: "+91 98765 43210",
  whatsapp: "919876543210", // Country code + 10-digit number without '+' or spaces
  email: "support@vidyasetuhometuition.in",
  officeAddress: "42, 2nd Floor, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038",
  upiId: "vidyasetu.tuition@okicici",
  upiMerchantName: "VidyaSetu Home Tuition",

  // Razorpay Key Placeholder
  // Replace with your actual Razorpay Key ID (e.g. "rzp_test_1DP5mmOlF5G5ag").
  // Leave as "rzp_test_XXXX" to use the built-in Demo Mode payment simulator.
  razorpayKey: "rzp_test_XXXX",

  // Admin Dashboard PIN
  adminPin: "1234",

  // Localities served (used for quick hints & contact map display)
  popularAreas: [
    { name: "Indiranagar", pincode: "560038" },
    { name: "Koramangala", pincode: "560034" },
    { name: "Jayanagar", pincode: "560041" },
    { name: "HSR Layout", pincode: "560102" },
    { name: "Whitefield", pincode: "560066" },
    { name: "Malleshwaram", pincode: "560003" },
  ],

  // Subjects Offered
  subjects: [
    "Mathematics",
    "Science (Physics, Chemistry, Biology)",
    "Physics",
    "Chemistry",
    "Biology",
    "English",
    "Hindi",
    "Kannada / Regional Language",
    "Social Studies",
    "Computer Science & Coding",
    "Accountancy",
    "Economics",
    "Business Studies",
    "All Subjects (Primary)",
  ],

  // Classes / Grades
  classes: [
    "Nursery / LKG / UKG",
    "Class 1",
    "Class 2",
    "Class 3",
    "Class 4",
    "Class 5",
    "Class 6",
    "Class 7",
    "Class 8",
    "Class 9",
    "Class 10",
    "Class 11",
    "Class 12",
    "Graduation (B.Sc / B.Com / B.Tech)",
    "Competitive Exams (JEE / NEET / Olympiad)",
  ],

  // Education Boards
  boards: ["CBSE", "ICSE", "State Board", "IB", "IGCSE", "Other"],

  // Tutor Specialties
  specialties: [
    "Olympiad Preparation",
    "Competitive Exams (JEE, NEET, UPSC, Banking)",
    "Spoken English & Phonics",
    "Coding & Robotics",
    "Special Needs Learning Support",
    "Music / Art / Calligraphy",
  ],

  // Monthly Tuition Budget Ranges (for Parent form)
  budgetRanges: [
    "₹2,500 – ₹4,000 / month",
    "₹4,000 – ₹6,000 / month",
    "₹6,000 – ₹9,000 / month",
    "₹9,000 – ₹12,000 / month",
    "₹12,000 – ₹18,000 / month",
    "₹18,000+ / month",
  ],

  daysOfWeek: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],

  timeSlots: [
    "Morning (6:30 AM – 11:30 AM)",
    "Afternoon (12:00 PM – 4:00 PM)",
    "Evening (4:00 PM – 7:30 PM)",
    "Night (7:30 PM – 9:30 PM)",
  ],

  qualifications: [
    "10th Pass",
    "12th Pass",
    "Diploma",
    "Graduate (B.A / B.Sc / B.Com / B.Tech)",
    "Post Graduate (M.A / M.Sc / M.Com / M.Tech)",
    "B.Ed / M.Ed",
    "PhD / Research Scholar",
    "Other",
  ],

  govtIdTypes: [
    "Aadhaar Card",
    "PAN Card",
    "Voter ID",
    "Driving License",
    "Passport",
  ],

  // Study Materials Library (14 curated entries across all 5 categories)
  materials: [
    {
      id: "MAT-001",
      title: "CBSE Class 10 Science PYQ 2019–2024 (Solved)",
      category: "PYQ",
      className: "Class 10",
      subject: "Science (Physics, Chemistry, Biology)",
      board: "CBSE",
      year: "2019–2024",
      pages: 148,
      fileUrl: "/files/cbse-class-10-science-pyq-2019-2024.pdf",
      description:
        "Chapter-wise past 6 years board question papers with official marking scheme answers, ray diagrams, and balanced chemical equations.",
      previewTopics: [
        "Chemical Reactions & Equations (24 Board Questions)",
        "Acids, Bases & Salts — Case Study Set",
        "Light: Reflection & Refraction Numericals",
        "Life Processes & Control-Coordination Diagrams",
      ],
    },
    {
      id: "MAT-002",
      title: "NCERT Mathematics Class 9 Complete Solutions",
      category: "Books",
      className: "Class 9",
      subject: "Mathematics",
      board: "CBSE",
      year: "2025 Ed.",
      pages: 210,
      fileUrl: "/files/ncert-maths-class-9-solutions.pdf",
      description:
        "Step-by-step textbook and exemplar solutions covering Number Systems, Polynomials, Triangles, Heron's Formula, and Surface Areas.",
      previewTopics: [
        "Ch 1: Number Systems — Rationalisation Steps",
        "Ch 6: Lines & Angles — Geometric Proofs",
        "Ch 7: Triangles — Congruence Theorems",
        "Ch 11: Surface Areas & Volumes — Solved Exercises",
      ],
    },
    {
      id: "MAT-003",
      title: "JEE Main Physics Formula & Concept Revision Notes",
      category: "Notes",
      className: "Competitive Exams (JEE / NEET / Olympiad)",
      subject: "Physics",
      board: "CBSE",
      year: "2025 Ed.",
      pages: 96,
      fileUrl: "/files/jee-main-physics-notes.pdf",
      description:
        "High-yield handwritten-style revision sheets covering Mechanics, Electrostatics, Current Electricity, Optics, and Modern Physics.",
      previewTopics: [
        "Rotational Motion & Moment of Inertia Table",
        "Gauss Law & Capacitor Network Shortcuts",
        "Electromagnetic Induction & AC Circuits",
        "Photoelectric Effect & Atomic Spectra Graphs",
      ],
    },
    {
      id: "MAT-004",
      title: "Class 5 Mental Maths & Word Problem Worksheets",
      category: "Worksheets",
      className: "Class 5",
      subject: "Mathematics",
      board: "ICSE",
      year: "2025",
      pages: 42,
      fileUrl: "/files/class-5-mental-maths-worksheets.pdf",
      description:
        "30 printable practice sheets with answer keys covering fractions, decimals, unitary method, perimeter, and time conversions.",
      previewTopics: [
        "Worksheet 1–6: Multi-digit Factors & Multiples",
        "Worksheet 7–14: Fractions & Decimal Operations",
        "Worksheet 15–22: Unitary Method Real-Life Sums",
        "Worksheet 23–30: Area, Perimeter & Speed Drills",
      ],
    },
    {
      id: "MAT-005",
      title: "CBSE Class 12 Mathematics Board Sample Papers (10 Sets)",
      category: "Sample Papers",
      className: "Class 12",
      subject: "Mathematics",
      board: "CBSE",
      year: "2025–26",
      pages: 132,
      fileUrl: "/files/cbse-class-12-maths-sample-papers.pdf",
      description:
        "10 full-length 80-mark mock question papers aligned to latest CBSE competency & assertion-reasoning blueprint with detailed solutions.",
      previewTopics: [
        "Matrices & Determinants — 5-Mark Case Questions",
        "Continuity, Differentiability & Applications",
        "Definite Integrals & Differential Equations",
        "Vectors, 3D Geometry & Bayes' Theorem",
      ],
    },
    {
      id: "MAT-006",
      title: "ICSE Class 10 English Grammar & Essay Compendium",
      category: "Books",
      className: "Class 10",
      subject: "English",
      board: "ICSE",
      year: "2025 Ed.",
      pages: 118,
      fileUrl: "/files/icse-class-10-english-grammar.pdf",
      description:
        "Comprehensive Paper-1 mastery guide with transformation of sentences, prepositions, formal/informal letters, and 25 model compositions.",
      previewTopics: [
        "Transformation of Sentences (150 Solved Drills)",
        "Appropriate Prepositions & Phrasal Verbs List",
        "Notice & Email Writing Scoring Format",
        "Argumentative & Narrative Essay Templates",
      ],
    },
    {
      id: "MAT-007",
      title: "Class 8 Science Chapter-Wise Quick Notes",
      category: "Notes",
      className: "Class 8",
      subject: "Science (Physics, Chemistry, Biology)",
      board: "CBSE",
      year: "2025",
      pages: 64,
      fileUrl: "/files/class-8-science-notes.pdf",
      description:
        "Concise summary notes with labelled diagrams for Microorganisms, Combustion, Force & Pressure, Sound, and Chemical Effects of Current.",
      previewTopics: [
        "Crop Production & Microorganisms Flowcharts",
        "Coal, Petroleum & Flame Zones Diagram",
        "Force, Pressure & Friction Conceptual Q&A",
        "Light, Human Eye & Reflection Rules",
      ],
    },
    {
      id: "MAT-008",
      title: "NEET Biology NCERT Line-by-Line Question Bank",
      category: "PYQ",
      className: "Competitive Exams (JEE / NEET / Olympiad)",
      subject: "Biology",
      board: "CBSE",
      year: "2016–2024",
      pages: 184,
      fileUrl: "/files/neet-biology-pyq-bank.pdf",
      description:
        "Previous 9 years NEET Biology MCQs mapped page-by-page to Class 11 and Class 12 NCERT chapters with assertion-reason explanations.",
      previewTopics: [
        "Plant Kingdom & Morphology of Flowering Plants",
        "Cell Cycle, Biomolecules & Enzyme Kinetics",
        "Human Physiology — Neural & Endocrine Control",
        "Molecular Basis of Inheritance & Biotechnology",
      ],
    },
    {
      id: "MAT-009",
      title: "Class 1–3 Phonics, Reading & Cursive Practice Sheets",
      category: "Worksheets",
      className: "Class 2",
      subject: "English",
      board: "CBSE",
      year: "2025",
      pages: 38,
      fileUrl: "/files/primary-phonics-reading-worksheets.pdf",
      description:
        "Engaging home-tuition worksheets for foundational reading comprehension, sight words, sentence framing, and neat handwriting.",
      previewTopics: [
        "Digraphs, Blends & Vowel Team Drills",
        "Short Story Comprehension Passages (15 Sets)",
        "Picture Composition Guided Prompts",
        "Punctuation & Nouns/Verbs Coloring Exercises",
      ],
    },
    {
      id: "MAT-010",
      title: "Class 12 Accountancy Partnership & Cash Flow PYQ",
      category: "PYQ",
      className: "Class 12",
      subject: "Accountancy",
      board: "CBSE",
      year: "2020–2024",
      pages: 112,
      fileUrl: "/files/class-12-accountancy-pyq.pdf",
      description:
        "Solved board questions on Partnership Admission/Retirement, Issue of Debentures, Ratio Analysis, and Cash Flow Statements.",
      previewTopics: [
        "Goodwill Valuation & Revaluation Account Formats",
        "Forfeiture & Reissue of Shares Ledger Entries",
        "Accounting Ratios — Quick Formula Sheet",
        "Cash Flow from Operating Activities Adjustments",
      ],
    },
    {
      id: "MAT-011",
      title: "Class 11 Organic Chemistry Reaction Mechanisms",
      category: "Notes",
      className: "Class 11",
      subject: "Chemistry",
      board: "CBSE",
      year: "2025",
      pages: 76,
      fileUrl: "/files/class-11-organic-chemistry-notes.pdf",
      description:
        "Clear visual maps for IUPAC nomenclature, isomerism, inductive/resonance effects, and hydrocarbon reaction pathways.",
      previewTopics: [
        "IUPAC Priority Order & Polyfunctional Naming",
        "Carbocation Stability & Hyperconjugation",
        "Alkanes, Alkenes & Markovnikov Rule Mechanisms",
        "Aromaticity & Benzene Electrophilic Substitution",
      ],
    },
    {
      id: "MAT-012",
      title: "State Board Class 10 Mathematics Model Question Papers",
      category: "Sample Papers",
      className: "Class 10",
      subject: "Mathematics",
      board: "State Board",
      year: "2025",
      pages: 88,
      fileUrl: "/files/state-board-class-10-maths-samples.pdf",
      description:
        "8 full-length state board blueprint sample papers with theorem proofs, ogive graphs, and step-marking solutions.",
      previewTopics: [
        "Arithmetic Progressions & Quadratic Equations",
        "Coordinate Geometry & Trigonometry Proofs",
        "Constructions & Tangents to Circles",
        "Statistics: Mean, Median, Mode & Ogive Curves",
      ],
    },
    {
      id: "MAT-013",
      title: "Class 6–8 Python & Logic Building Workbook",
      category: "Books",
      className: "Class 7",
      subject: "Computer Science & Coding",
      board: "ICSE",
      year: "2025",
      pages: 92,
      fileUrl: "/files/class-6-8-python-workbook.pdf",
      description:
        "Beginner-friendly coding exercises for home tuition sessions covering variables, loops, functions, and mini logic puzzles.",
      previewTopics: [
        "Flowcharts, Variables & Input/Output Basics",
        "If-Else Conditionals & Number Guessing Game",
        "For/While Loops & Pattern Printing Exercises",
        "Lists, Strings & Simple Function Projects",
      ],
    },
    {
      id: "MAT-014",
      title: "Class 10 Social Studies Map Work & Timeline Worksheets",
      category: "Worksheets",
      className: "Class 10",
      subject: "Social Studies",
      board: "CBSE",
      year: "2025",
      pages: 34,
      fileUrl: "/files/class-10-sst-map-worksheets.pdf",
      description:
        "Printable outline maps of India covering Congress Sessions, Soil Types, Major Dams, Mineral Belts, and Software Technology Parks.",
      previewTopics: [
        "History Map: Nationalism in India Key Centres",
        "Geography: Major River Dams & Rice/Wheat Belts",
        "Minerals: Iron Ore, Coal & Oil Fields Locations",
        "Lifelines: Major Sea Ports & International Airports",
      ],
    },
  ],
};
