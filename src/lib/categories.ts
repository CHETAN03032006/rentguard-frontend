import type { RedFlagCategory, Severity } from "./types";

export interface CategoryMeta {
  key: RedFlagCategory;
  label: string;
  short: string;
  blurb: string;
  accent: string; // tailwind-safe hex
  ring: string;
  icon: string; // lucide icon name resolved in <CategoryIcon />
}

export const CATEGORIES: Record<RedFlagCategory, CategoryMeta> = {
  deposit: {
    key: "deposit",
    label: "Security Deposit",
    short: "Deposit",
    blurb: "Size of the deposit and whether refund terms, timelines and deductions are spelled out.",
    accent: "#5EEAD4",
    ring: "rgba(94,234,212,0.35)",
    icon: "Wallet",
  },
  lockin: {
    key: "lockin",
    label: "Lock-in & Early Exit",
    short: "Lock-in",
    blurb: "Minimum stay you're bound to, and what it costs you to leave early.",
    accent: "#A78BFA",
    ring: "rgba(167,139,250,0.35)",
    icon: "Lock",
  },
  escalation: {
    key: "escalation",
    label: "Rent Escalation",
    short: "Escalation",
    blurb: "How much the rent rises, when, and whether the rise is capped or open-ended.",
    accent: "#FBBF24",
    ring: "rgba(251,191,36,0.35)",
    icon: "TrendingUp",
  },
  notice_asymmetry: {
    key: "notice_asymmetry",
    label: "Notice Period Asymmetry",
    short: "Notice",
    blurb: "When the landlord can leave you with 1 month but you need 3 months to leave.",
    accent: "#60A5FA",
    ring: "rgba(96,165,250,0.35)",
    icon: "Scale",
  },
  entry_rights: {
    key: "entry_rights",
    label: "Landlord Entry Rights",
    short: "Entry",
    blurb: "Whether the landlord may enter your home without notice or your consent.",
    accent: "#F472B6",
    ring: "rgba(244,114,182,0.35)",
    icon: "DoorOpen",
  },
  maintenance: {
    key: "maintenance",
    label: "Maintenance & Repairs",
    short: "Repairs",
    blurb: "Who fixes what — structural defects, seepage, appliance failure, day-to-day upkeep.",
    accent: "#34D399",
    ring: "rgba(52,211,153,0.35)",
    icon: "Wrench",
  },
  eviction: {
    key: "eviction",
    label: "Eviction & Termination",
    short: "Eviction",
    blurb: "Arbitrary termination, vague 'misconduct' triggers, and eviction without due process.",
    accent: "#FB7185",
    ring: "rgba(251,113,133,0.35)",
    icon: "Gavel",
  },
  hidden_charges: {
    key: "hidden_charges",
    label: "Hidden Charges",
    short: "Hidden fees",
    blurb: "Inflated electricity units, exit cleaning fees, unlisted maintenance and 'admin' costs.",
    accent: "#F97316",
    ring: "rgba(249,115,22,0.35)",
    icon: "Receipt",
  },
  missing_clauses: {
    key: "missing_clauses",
    label: "Missing Clauses",
    short: "Missing",
    blurb: "Protections a fair agreement should contain that this one simply omits.",
    accent: "#94A3B8",
    ring: "rgba(148,163,184,0.35)",
    icon: "FileQuestion",
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

export const SEVERITY_META: Record<
  Severity,
  { label: string; color: string; bg: string; border: string; weight: number }
> = {
  low: {
    label: "Low",
    color: "text-emerald-300",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/30",
    weight: 1,
  },
  medium: {
    label: "Medium",
    color: "text-amber-300",
    bg: "bg-amber-400/10",
    border: "border-amber-400/30",
    weight: 2,
  },
  high: {
    label: "High",
    color: "text-rose-300",
    bg: "bg-rose-400/10",
    border: "border-rose-400/30",
    weight: 3,
  },
  critical: {
    label: "Critical",
    color: "text-red-200",
    bg: "bg-red-500/15",
    border: "border-red-500/40",
    weight: 4,
  },
};

export const RISK_BANDS = [
  { key: "dangerous", min: 0, max: 34, label: "Dangerous", color: "#F43F5E" },
  { key: "risky", min: 35, max: 54, label: "Risky", color: "#FB7185" },
  { key: "caution", min: 55, max: 74, label: "Needs caution", color: "#FBBF24" },
  { key: "safe", min: 75, max: 100, label: "Fairly safe", color: "#34D399" },
] as const;

export function bandForScore(score: number) {
  return (
    RISK_BANDS.find((b) => score >= b.min && score <= b.max) ?? RISK_BANDS[1]
  );
}

export const LANGUAGES: { code: string; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "mr", label: "Marathi", native: "मराठी" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "bn", label: "Bengali", native: "বাংলা" },
  { code: "gu", label: "Gujarati", native: "ગુજરાતી" },
  { code: "mixed", label: "Mixed / auto-detect", native: "Auto" },
];

export const INDIAN_STATES = [
  "Karnataka",
  "Maharashtra",
  "Delhi",
  "Tamil Nadu",
  "Telangana",
  "West Bengal",
  "Gujarat",
  "Rajasthan",
  "Uttar Pradesh",
  "Haryana",
  "Kerala",
  "Punjab",
  "Madhya Pradesh",
  "Other / Model Tenancy Act",
];

/** The "fair agreement" baseline used by the side-by-side comparator. */
export const FAIR_BASELINE: { term: string; fair: string; why: string }[] = [
  { term: "Security deposit", fair: "≤ 2 months rent (residential)", why: "Model Tenancy Act s.11(2) caps residential deposit at 2 months." },
  { term: "Deposit refund", fair: "Within 30 days of vacant possession", why: "A stated timeline is what makes the deposit recoverable in practice." },
  { term: "Notice period", fair: "1 month, symmetric for both parties", why: "Asymmetry is the single most common unfair term in Indian PG deals." },
  { term: "Lock-in", fair: "None, or ≤ 3 months with pro-rata exit", why: "Long lock-ins convert a tenancy into a debt trap." },
  { term: "Rent escalation", fair: "≤ 5% once, after 11–12 months", why: "Anything above 10%/yr is well outside market norm." },
  { term: "Landlord entry", fair: "24h written notice, daytime only", why: "Tenant has a right to quiet enjoyment of the premises." },
  { term: "Structural repairs", fair: "Landlord's cost, 7-day cure period", why: "Karnataka Rent Act s.22 puts structural duty on the landlord." },
  { term: "Electricity", fair: "Billed at actual BESCOM/MSEDCL tariff", why: "PGs commonly charge ₹8–12/unit against a ~₹6 actual tariff." },
  { term: "Termination", fair: "Only on stated grounds + notice + hearing", why: "Arbitrary termination is void under most state rent acts." },
  { term: "Exit cleaning fee", fair: "Not applicable / actuals with proof", why: "Flat 'cleaning' fees are usually unenforceable deductions." },
];
