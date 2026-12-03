import {
  Boxes,
  CalendarCheck,
  ChartLine,
  ClipboardList,
  GraduationCap,
  Receipt,
  ShoppingCart,
  Stethoscope,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

/**
 * ITQAAN products. The /products overview and every /products/[slug] page
 * read from here.
 *
 * SAMPLE PRODUCTS: these three are placeholders that show the design. Each is
 * marked `sample: true`, which displays a small "Sample" badge on the site.
 * Replace them with ITQAAN's real products (and set `sample: false`) before
 * launch. The screens are drawn in code, not real screenshots.
 */

/** Kinds of mini UI snippet shown beside each feature (see FeatureSnippet). */
export type SnippetKind = "chart" | "list" | "calendar" | "receipt" | "people" | "stock";

export type Product = {
  slug: string;
  name: string;
  /** Short category label, e.g. "Education". */
  category: string;
  icon: LucideIcon;
  /** Accent colour used for the product's mock-up and highlights. */
  accent: string;
  sample: boolean;
  /** Small status pill in the hero, e.g. "New" or "Coming soon". */
  status: string;
  /** Two-tone headline: bold part, then grey continuation. */
  tagline: [string, string];
  description: string;
  sectors: string[];
  /** Labels used inside the drawn app screen. */
  screen: { menu: string[]; stats: { label: string; value: string }[] };
  benefits: { title: string; text: string }[];
  features: { title: string; text: string; icon: LucideIcon; snippet: SnippetKind }[];
  steps: { title: string; text: string }[];
  faqs: { question: string; answer: string }[];
  /** Related ITQAAN service page. */
  service: { label: string; href: string };
};

const ONBOARDING = [
  { title: "Demo & planning", text: "We show you the system and agree how it should fit your organization." },
  { title: "Setup & data", text: "We configure everything and move your existing records across." },
  { title: "Training", text: "Your team learns the system in practical, hands-on sessions." },
  { title: "Go live & support", text: "You launch with our team on hand, and we keep supporting you after." },
];

export const PRODUCTS: Product[] = [
  {
    slug: "school-management",
    name: "School Management System",
    category: "Education",
    icon: GraduationCap,
    accent: "#425aa8",
    sample: true,
    status: "New",
    tagline: ["Run your whole school from one place.", "Students, fees, attendance and results, always up to date."],
    description:
      "A complete system for schools and colleges that brings admissions, attendance, fees, exams and parent communication together, so staff spend less time on paperwork and more time on students.",
    sectors: ["Primary & secondary schools", "Colleges", "Training centres"],
    screen: {
      menu: ["Dashboard", "Students", "Attendance", "Fees", "Exams", "Reports"],
      stats: [
        { label: "Students", value: "1,240" },
        { label: "Attendance", value: "96%" },
        { label: "Fees paid", value: "88%" },
      ],
    },
    benefits: [
      { title: "Everything in one system", text: "No more separate spreadsheets for students, fees and results." },
      { title: "Parents stay informed", text: "Share attendance, results and announcements instantly." },
      { title: "Reports in seconds", text: "See how your school is doing at any moment." },
    ],
    features: [
      { title: "Student records & admissions", text: "Keep every student's details, documents and history in one secure profile, from enrolment to graduation.", icon: Users, snippet: "people" },
      { title: "Attendance tracking", text: "Teachers mark attendance in seconds, and absences are flagged automatically.", icon: CalendarCheck, snippet: "calendar" },
      { title: "Fees & payments", text: "Issue invoices, record payments and see outstanding balances at a glance.", icon: Wallet, snippet: "receipt" },
      { title: "Exams & report cards", text: "Enter marks once and generate report cards and performance charts automatically.", icon: ChartLine, snippet: "chart" },
    ],
    steps: ONBOARDING,
    faqs: [
      { question: "Can parents access the system?", answer: "Yes. Parents can be given their own access to view attendance, results and announcements." },
      { question: "Can we import our existing student records?", answer: "Yes. During setup we move your existing records into the system so you start with complete data." },
      { question: "Does it work on phones?", answer: "Yes. The system works in a web browser on computers, tablets and phones." },
    ],
    service: { label: "ERP & Business Systems", href: "/services/business-systems" },
  },
  {
    slug: "clinic-management",
    name: "Clinic Management System",
    category: "Healthcare",
    icon: Stethoscope,
    accent: "#5f8a17",
    sample: true,
    status: "New",
    tagline: ["Spend less time on admin, more on patients.", "Appointments, records and billing in one secure system."],
    description:
      "A secure system for clinics and hospitals that manages patient records, appointments, prescriptions and billing, helping your team work faster and keep information safe.",
    sectors: ["Clinics", "Hospitals", "Pharmacies", "Laboratories"],
    screen: {
      menu: ["Dashboard", "Patients", "Appointments", "Pharmacy", "Billing", "Reports"],
      stats: [
        { label: "Patients today", value: "86" },
        { label: "Appointments", value: "42" },
        { label: "Invoices", value: "37" },
      ],
    },
    benefits: [
      { title: "Secure patient records", text: "Access controls keep sensitive information safe." },
      { title: "Shorter waiting times", text: "Organized appointments keep the day running smoothly." },
      { title: "Accurate billing", text: "Every visit, test and prescription is billed correctly." },
    ],
    features: [
      { title: "Patient records", text: "Keep medical history, visits and test results together in one secure profile.", icon: ClipboardList, snippet: "list" },
      { title: "Appointment scheduling", text: "Book, reschedule and track appointments for every doctor and department.", icon: CalendarCheck, snippet: "calendar" },
      { title: "Billing & insurance", text: "Create invoices for consultations, tests and medicines in a few clicks.", icon: Receipt, snippet: "receipt" },
      { title: "Reports & insights", text: "Track patient numbers, revenue and busy times to plan staff and resources.", icon: ChartLine, snippet: "chart" },
    ],
    steps: ONBOARDING,
    faqs: [
      { question: "Is patient data kept secure?", answer: "Yes. Access is controlled by role, so staff only see what they need, and data is backed up regularly." },
      { question: "Can it handle several departments?", answer: "Yes. Departments, doctors and services can be set up to match how your facility works." },
      { question: "Can we start with only some features?", answer: "Yes. Many clients start with records and appointments and add billing or pharmacy later." },
    ],
    service: { label: "Custom Software", href: "/services/custom-software" },
  },
  {
    slug: "inventory-pos",
    name: "Inventory & POS System",
    category: "Retail & Trade",
    icon: ShoppingCart,
    accent: "#0171e3",
    sample: true,
    status: "Coming soon",
    tagline: ["Know your stock and sales in real time.", "Sell faster, avoid stock-outs and see what's working."],
    description:
      "A point-of-sale and inventory system for shops, supermarkets and wholesalers. Ring up sales quickly, track stock across branches and get clear reports on what's selling.",
    sectors: ["Shops & supermarkets", "Wholesalers", "Restaurants", "Pharmacies"],
    screen: {
      menu: ["Dashboard", "Sales", "Products", "Stock", "Customers", "Reports"],
      stats: [
        { label: "Sales today", value: "$4,820" },
        { label: "Orders", value: "312" },
        { label: "Low stock", value: "9" },
      ],
    },
    benefits: [
      { title: "Faster checkout", text: "Simple screens help cashiers serve customers quickly." },
      { title: "No more stock surprises", text: "Low-stock alerts tell you what to reorder and when." },
      { title: "Every branch in view", text: "See sales and stock across all locations in one place." },
    ],
    features: [
      { title: "Point of sale", text: "Ring up sales, print receipts and accept different payment methods.", icon: Receipt, snippet: "receipt" },
      { title: "Inventory & stock alerts", text: "Track stock levels in real time and get alerts before items run out.", icon: Boxes, snippet: "stock" },
      { title: "Customers & loyalty", text: "Keep customer details and purchase history to serve regulars better.", icon: Users, snippet: "people" },
      { title: "Sales reports", text: "See best sellers, profit and busy hours to make better decisions.", icon: ChartLine, snippet: "chart" },
    ],
    steps: ONBOARDING,
    faqs: [
      { question: "Does it work with barcode scanners and receipt printers?", answer: "Yes. It's designed to work with common barcode scanners and receipt printers." },
      { question: "Can we manage more than one branch?", answer: "Yes. Stock and sales can be tracked for each branch and viewed together." },
      { question: "When will it be available?", answer: "It's coming soon. Contact us to register your interest and we'll keep you updated." },
    ],
    service: { label: "Custom Software", href: "/services/custom-software" },
  },
];

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug) ?? null;
}
