import {
  BadgeCheck,
  CalendarClock,
  ClipboardCheck,
  Compass,
  GraduationCap,
  ListChecks,
  Map,
  School,
  ShieldCheck,
  UserCheck,
  type LucideIcon,
} from "lucide-react";

export type Step = { title: string; body: string; icon: LucideIcon };

export const audience = {
  heading: "Built for internationally trained dentists",
  intro:
    "If you earned your dental degree outside the United States and want to pursue advanced-standing DDS or DMD, the process can feel scattered: different exams, credential evaluations, documents and school-specific rules. DentiVara puts it in one place.",
  points: [
    {
      title: "First-time applicants",
      body: "Understand what to prepare and in what order, without guessing what you missed.",
      icon: Compass,
    },
    {
      title: "Repeat applicants",
      body: "Review where your profile stands and rebuild a focused plan for the next cycle.",
      icon: ClipboardCheck,
    },
    {
      title: "Planning ahead",
      body: "Start early for the next application cycle and keep every deadline in view.",
      icon: CalendarClock,
    },
  ] satisfies Step[],
};

export const intakeTopics = [
  "Exams",
  "TOEFL",
  "Credential evaluation",
  "Experience",
  "Letters of recommendation",
  "CV",
  "Statement",
  "School deadlines",
];

export const howItWorks: Step[] = [
  {
    title: "Share your profile",
    body: "A short intake covers your exams, TOEFL, credential evaluation, experience and the status of your letters, CV and statement.",
    icon: UserCheck,
  },
  {
    title: "Get your readiness checklist",
    body: "See transparent tasks, your next three actions and dates. Progress reflects tasks completed, not a prediction of admission.",
    icon: ListChecks,
  },
  {
    title: "Shortlist programs",
    body: "Browse programs with links to official sources and the date each school was last checked.",
    icon: School,
  },
  {
    title: "Track your applications",
    body: "Save schools, follow each stage, and keep deadlines, checklists and notes together. You stay in control of every submission.",
    icon: Map,
  },
];

export type Plan = {
  name: string;
  price: string;
  cadence: string;
  status: string;
  features: string[];
  highlighted?: boolean;
};

export const plans: Plan[] = [
  {
    name: "Explorer",
    price: "Free",
    cadence: "",
    status: "Included at early access",
    features: [
      "Account and applicant profile",
      "Personalized readiness checklist",
      "Browse the program directory",
      "Shortlist schools",
      "Limited reminders",
    ],
  },
  {
    name: "Navigator",
    price: "$149",
    cadence: "per application cycle",
    status: "Pilot price, opens at early access",
    highlighted: true,
    features: [
      "Everything in Explorer",
      "Progress workspace and application tracker",
      "Enhanced reminders and templates",
      "Defined support scope",
    ],
  },
  {
    name: "Mentor session",
    price: "$99",
    cadence: "per 45-minute session",
    status: "Optional add-on, limited availability",
    features: [
      "Live video guidance",
      "Booked at your convenience",
      "Offered once qualified mentors are ready",
    ],
  },
];

export const principles: Step[] = [
  {
    title: "You stay in control",
    body: "You own your applications, school accounts and final submissions. We never submit on your behalf.",
    icon: UserCheck,
  },
  {
    title: "Sourced, dated school information",
    body: "Each school fact links to its official source with the date it was last checked. Anything unclear is marked “confirm with program.” AI tools help us gather it.",
    icon: BadgeCheck,
  },
  {
    title: "No predictions, no promises",
    body: "Readiness shows tasks completed. We do not score or predict your chances, and we do not guarantee admission.",
    icon: ShieldCheck,
  },
  {
    title: "Independent by design",
    body: "DentiVara is not affiliated with ADEA, CAAPID or any dental school.",
    icon: GraduationCap,
  },
];

export const faqs = [
  {
    q: "What is DentiVara?",
    a: "DentiVara is an independent admissions planning platform for internationally trained dentists applying to advanced-standing DDS and DMD programs in the United States. It helps you organize requirements, shortlist programs and track your progress.",
  },
  {
    q: "Is DentiVara affiliated with ADEA, CAAPID or any dental school?",
    a: "No. We are independent. All admissions decisions are made by schools, and requirements and deadlines must always be verified with official program sources.",
  },
  {
    q: "Will you tell me my chances of admission?",
    a: "No. We do not predict or guarantee admission. Your readiness percentage reflects the planning tasks you have completed, nothing more.",
  },
  {
    q: "Do you submit my application for me?",
    a: "No. You keep full control of your official application, your school accounts and every final submission.",
  },
  {
    q: "Which application cycle is this for?",
    a: "Early access opens in February 2027 and is aimed at applicants preparing for the next application cycle. Please confirm official cycle dates with ADEA CAAPID.",
  },
  {
    q: "How accurate is the school information?",
    a: "Each published fact shows its source link and when it was last checked. Details can change, so please verify with the school before acting.",
  },
  {
    q: "How much does it cost?",
    a: "Explorer is free. Navigator is planned at a pilot price of $149 per application cycle, and optional 45-minute mentor sessions are planned at $99. Prices are pilot values and may change. Third-party school fees and exam fees are not included.",
  },
  {
    q: "What personal information do you store?",
    a: "Only the admissions-planning details needed to run the service. We do not ask for your passport, Social Security number or passwords to any admissions site.",
  },
];
