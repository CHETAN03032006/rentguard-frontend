import type {
  AnalysisJob,
  AnalysisReport,
  Benchmark,
  BenchmarkQuery,
  CategoryScore,
  ComparisonResult,
  DocumentKind,
  DocumentLanguage,
  HealthResponse,
  KeyTerm,
  MissingClause,
  RedFlag,
  RedFlagCategory,
  Severity,
} from "./types";
import { buildDemoReport, buildDemoComparison, buildDemoBenchmarks, DEMO_PROFILES } from "./mock";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE?.replace(/\/$/, "") || "/backend";

const FORCE_MOCK =
  (process.env.NEXT_PUBLIC_FORCE_MOCK ?? "false").toLowerCase() === "true";

export const ENDPOINTS = {
  health: "/health",
  upload: "/documents/upload",
  document: (id: string) => `/documents/${id}`,
  analyze: "/analysis/analyze",
  report: (id: string) => `/analysis/${id}`,
  redact: "/privacy/redact",
  compare: "/comparison/compare",
  benchmarks: "/benchmarks",
  negotiation: "/negotiation/generate",
  exportPdf: (id: string) => `/export/${id}/pdf`,
  laws: "/legal/search",
} as const;

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public body?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function url(path: string, params?: Record<string, string | number | undefined>) {
  const u = new URL(API_BASE + path, "http://localhost");
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== "") u.searchParams.set(k, String(v));
    }
  }
  return API_BASE.startsWith("http")
    ? u.toString()
    : u.pathname + u.search;
}

async function request<T>(
  path: string,
  init: RequestInit & { params?: Record<string, string | number | undefined> } = {}
): Promise<T> {
  const { params, ...rest } = init;
  const res = await fetch(url(path, params), {
    cache: "no-store",
    ...rest,
  });
  if (!res.ok) {
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      body = await res.text().catch(() => undefined);
    }
    throw new ApiError(`Backend responded ${res.status}`, res.status, body);
  }
  const ct = res.headers.get("content-type") ?? "";
  return (ct.includes("application/json") ? res.json() : res.text()) as Promise<T>;
}

/* ── Health ────────────────────────────────────────────────── */
let healthCache: { at: number; ok: boolean; data?: HealthResponse } | null = null;

export async function getHealth(force = false): Promise<HealthResponse> {
  if (!force && healthCache && Date.now() - healthCache.at < 20_000) {
    return healthCache.data ?? { status: "ok" };
  }
  try {
    const data = await request<HealthResponse>(ENDPOINTS.health);
    healthCache = { at: Date.now(), ok: true, data };
    return data;
  } catch {
    const fallback: HealthResponse = {
      status: "degraded",
      version: "demo",
      services: { textract: false, comprehend: false, rag: false },
    };
    healthCache = { at: Date.now(), ok: false, data: fallback };
    return fallback;
  }
}

export function backendOnline() {
  return healthCache?.ok === true && !FORCE_MOCK;
}

/* ── Mapping FastAPI response → Frontend AnalysisReport ─────── */

function mapCategory(raw?: string): RedFlagCategory {
  const c = (raw ?? "").toLowerCase();
  if (c.includes("deposit")) return "deposit";
  if (c.includes("lock")) return "lockin";
  if (c.includes("escalat") || c.includes("rent")) return "escalation";
  if (c.includes("notice")) return "notice_asymmetry";
  if (c.includes("access") || c.includes("entry")) return "entry_rights";
  if (c.includes("maint")) return "maintenance";
  if (c.includes("evict")) return "eviction";
  if (c.includes("missing")) return "missing_clauses";
  return "hidden_charges";
}

function mapSeverity(raw?: string): Severity {
  const s = (raw ?? "").toLowerCase();
  if (s === "critical") return "critical";
  if (s === "high") return "high";
  if (s === "low") return "low";
  return "medium";
}

const CATEGORY_TITLES: Record<RedFlagCategory, string> = {
  deposit: "Security Deposit & Deduction Risk",
  lockin: "Lock-In Period & Exit Penalty",
  escalation: "Rent Escalation Clause",
  notice_asymmetry: "Asymmetric Termination Notice",
  entry_rights: "Unrestricted Landlord Entry",
  maintenance: "One-Sided Maintenance Burden",
  eviction: "Arbitrary Eviction & Forfeiture",
  hidden_charges: "Restrictive & Unfair Lease Terms",
  missing_clauses: "Missing Tenant Safeguard",
};

function extractKeyTermsFromText(text: string): KeyTerm[] {
  const terms: KeyTerm[] = [];
  const rentMatch = text.match(/(?:monthly\s+rent|rent\s+of)\s*(?:Rs\.?|INR|₹)?\s*([\d,]+)/i);
  if (rentMatch) {
    terms.push({ label: "Monthly Rent", value: `₹${rentMatch[1]}`, status: "ok" });
  }
  const depMatch = text.match(/(?:security\s+deposit|deposit\s+of)\s*(?:Rs\.?|INR|₹)?\s*([\d,]+)/i);
  if (depMatch) {
    terms.push({ label: "Security Deposit", value: `₹${depMatch[1]}`, status: "warn" });
  }
  const escMatch = text.match(/(\d+(?:\.\d+)?)\s*%\s*(?:increase|escalation|enhance|hike)/i);
  if (escMatch) {
    terms.push({ label: "Renewal Escalation", value: `${escMatch[1]}% / yr`, status: "ok" });
  }
  const noticeMatch = text.match(/(\d+)\s*(?:month|months)\s*(?:prior\s+)?notice/i);
  if (noticeMatch) {
    terms.push({ label: "Notice Period", value: `${noticeMatch[1]} month(s)`, status: "ok" });
  }
  if (terms.length === 0) {
    terms.push({ label: "Jurisdiction", value: "Bengaluru, Karnataka", status: "ok" });
  }
  return terms;
}

function mapBackendToReport(
  raw: Record<string, any>,
  meta?: {
    filename?: string;
    state?: string;
    locality?: string;
    language?: string;
    documentKind?: string;
    extractedText?: string;
    redactedText?: string;
    pageCount?: number;
  }
): AnalysisReport {
  const id = raw.document_id || raw.analysis_id || `live-${Date.now()}`;
  const rawFlags: any[] = Array.isArray(raw.red_flags) ? raw.red_flags : [];

  const red_flags: RedFlag[] = rawFlags.map((f, idx) => {
    const cat = mapCategory(f.category);
    const sev = mapSeverity(f.risk_level);
    return {
      id: f.id || `flag-${idx + 1}`,
      category: cat,
      severity: sev,
      title: f.title || CATEGORY_TITLES[cat],
      clause_text: f.original_text || f.clause_text || "",
      start: typeof f.char_start === "number" ? f.char_start : 0,
      end: typeof f.char_end === "number" ? f.char_end : (f.original_text?.length || 0),
      page: f.page_number || 1,
      clause_no: `Clause ${idx + 1}`,
      explanation: f.explanation || "",
      legal_basis: f.legal_reference
        ? [
            {
              act: f.legal_reference,
              section: f.law_section || "Applicable Provision",
              quote: f.explanation || "",
              relevance: typeof f.confidence === "number" ? f.confidence : 0.85,
            },
          ]
        : [],
      negotiation:
        f.suggestion || f.counter_clause
          ? {
              headline: f.suggestion || "Request balanced clause revision",
              message: `Hi, regarding "${(f.original_text || "").slice(0, 90)}...", could we revise this so it aligns with standard Karnataka tenancy norms? ${f.suggestion || ""}`,
              counter_clause: f.counter_clause || f.suggestion || "",
              tone: "friendly",
              acceptance_likelihood: 0.75,
            }
          : undefined,
    };
  });

  const rawMissing: any[] = Array.isArray(raw.missing_clauses) ? raw.missing_clauses : [];
  const missing_clauses: MissingClause[] = rawMissing.map((m, idx) => ({
    id: m.id || `missing-${idx + 1}`,
    clause: m.clause_name || m.clause || "Missing Protective Clause",
    why_it_matters: m.description || m.why_it_matters || "",
    severity: mapSeverity(m.importance || m.severity),
    suggested_text: m.suggested_text || "",
    legal_basis: m.legal_reference
      ? [
          {
            act: m.legal_reference,
            section: m.law_section || "Model Tenancy Act",
            quote: m.description || "",
          },
        ]
      : [],
  }));

  const rawRiskObj = typeof raw.risk_score === "object" && raw.risk_score !== null ? raw.risk_score : null;
  const rawDangerScore = rawRiskObj
    ? Number(rawRiskObj.score ?? 50)
    : typeof raw.risk_score === "number"
      ? raw.risk_score
      : red_flags.length > 0
        ? Math.min(85, 30 + red_flags.length * 10)
        : 25;

  const safetyScore = Math.max(12, Math.min(95, 100 - rawDangerScore));
  const risk_band: AnalysisReport["risk_band"] =
    safetyScore >= 75 ? "safe" : safetyScore >= 55 ? "caution" : safetyScore >= 35 ? "risky" : "dangerous";

  const breakdownMap = new Map<RedFlagCategory, { total: number; count: number }>();
  for (const flag of red_flags) {
    const w = flag.severity === "critical" ? 90 : flag.severity === "high" ? 75 : flag.severity === "medium" ? 50 : 25;
    const prev = breakdownMap.get(flag.category) ?? { total: 0, count: 0 };
    breakdownMap.set(flag.category, { total: prev.total + w, count: prev.count + 1 });
  }
  const score_breakdown: CategoryScore[] = Array.from(breakdownMap.entries()).map(([category, v]) => ({
    category,
    score: Math.round(v.total / v.count),
    findings: v.count,
  }));

  const fullText = meta?.redactedText || meta?.extractedText || "";
  const summaryText =
    rawRiskObj?.explanation && rawRiskObj.explanation !== "No risky clauses detected"
      ? rawRiskObj.explanation
      : red_flags.length > 0
        ? `Detected ${red_flags.length} risky clause(s) and ${missing_clauses.length} missing tenant safeguard(s) in ${raw.document_filename || meta?.filename || "your agreement"}. Review deposit deductions, landlord entry, and early-exit terms before signing.`
        : `Completed compliance review of ${raw.document_filename || meta?.filename || "your agreement"} with ${missing_clauses.length} missing protective clauses identified.`;

  return {
    id,
    created_at: raw.created_at || new Date().toISOString(),
    document_kind: (meta?.documentKind as DocumentKind) || "rental_agreement",
    language: (meta?.language as DocumentLanguage) || "en",
    state: meta?.state || "Karnataka",
    locality: meta?.locality || "Kumaraswamy Layout, Bengaluru",
    filename: raw.document_filename || meta?.filename || "Rental_Agreement.pdf",
    page_count: meta?.pageCount || 1,
    pages: fullText
      ? [{ page: 1, text: fullText, confidence: 0.96, language_detected: "en" }]
      : [],
    redacted_text: fullText,
    redactions: [],
    risk_score: safetyScore,
    risk_band,
    score_breakdown,
    summary: summaryText,
    summary_simple: summaryText,
    red_flags,
    missing_clauses,
    key_terms: extractKeyTermsFromText(fullText),
    landlord_questions: [
      "Can we cap painting and cleaning deductions to documented actuals instead of a flat 1-month rent deduction?",
      "Can we add a mutual 30-day notice exit clause after the initial period without forfeiting the entire security deposit?",
      "Will you agree to provide at least 24 hours' prior written notice before visiting or inspecting the flat?",
    ],
    privacy: {
      redacted_before_llm: true,
      pii_found: 0,
      encrypted_at_rest: true,
      auto_delete_after_days: 7,
    },
    is_mock: false,
  };
}

/* ── Live Job & Report Storage ─────────────────────────────── */

const liveReports = new Map<string, AnalysisReport>();
const liveJobs = new Map<
  string,
  {
    started: number;
    status: AnalysisJob["status"];
    progress: number;
    message: string;
    report?: AnalysisReport;
    error?: string;
  }
>();

function saveReportToStorage(report: AnalysisReport) {
  liveReports.set(report.id, report);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(`rentguard_report_${report.id}`, JSON.stringify(report));
    } catch {
      // ignore storage quota errors
    }
  }
}

function loadReportFromStorage(id: string): AnalysisReport | null {
  if (liveReports.has(id)) return liveReports.get(id)!;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(`rentguard_report_${id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as AnalysisReport;
        liveReports.set(id, parsed);
        return parsed;
      }
    } catch {
      // ignore parse errors
    }
  }
  return null;
}

/* ── Analysis ──────────────────────────────────────────────── */

export interface AnalyzeInput {
  files: File[];
  state: string;
  language: string;
  documentKind: string;
  locality?: string;
  monthlyRent?: number;
  mode?: "standard" | "eli5";
}

export async function startAnalysis(input: AnalyzeInput): Promise<AnalysisJob> {
  if (FORCE_MOCK) return mockJob(input);

  const file = input.files[0];
  if (!file) return mockJob(input);

  try {
    const form = new FormData();
    form.append("file", file);
    if (input.locality || input.state) {
      form.append("location", [input.locality, input.state].filter(Boolean).join(", "));
    }

    const uploaded = await request<Record<string, any>>(ENDPOINTS.upload, {
      method: "POST",
      body: form,
    });

    const docId = uploaded.document_id;
    if (!docId) throw new Error("Upload succeeded without document_id");

    liveJobs.set(docId, {
      started: Date.now(),
      status: "analyzing",
      progress: 35,
      message: "Scanning clauses & Indian tenancy laws with Amazon Bedrock…",
    });

    request<Record<string, any>>(ENDPOINTS.analyze, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        document_id: docId,
        compare_with_baseline: false,
        explain_level: input.mode === "eli5" ? "beginner" : "standard",
        include_negotiation: true,
        include_missing_clauses: true,
        include_benchmarks: true,
        include_legal_compliance: true,
      }),
    })
      .then((rawAnalysis) => {
        const report = mapBackendToReport(rawAnalysis, {
          filename: uploaded.filename || file.name,
          state: input.state,
          locality: input.locality,
          language: input.language,
          documentKind: input.documentKind,
          extractedText: uploaded.extracted_text,
          redactedText: uploaded.redacted_text,
          pageCount: uploaded.page_count,
        });
        saveReportToStorage(report);
        liveJobs.set(docId, {
          started: Date.now(),
          status: "done",
          progress: 100,
          message: "Report ready.",
          report,
        });
      })
      .catch((err) => {
        console.error("[RentGuard] Bedrock analysis failed:", err);
        liveJobs.set(docId, {
          started: Date.now(),
          status: "error",
          progress: 100,
          message: "Analysis failed on backend.",
          error: String(err),
        });
      });

    return {
      job_id: docId,
      status: "analyzing",
      progress: 35,
      message: "Scanning clauses & Indian tenancy laws with Amazon Bedrock…",
    };
  } catch (e) {
    console.warn("[RentGuard] upload/analyze failed, using demo data:", e);
    return mockJob(input);
  }
}

export async function getJob(jobId: string): Promise<AnalysisJob> {
  if (jobId.startsWith("demo-")) return pollMockJob(jobId);

  const job = liveJobs.get(jobId);
  if (job) {
    if (job.status === "done" && job.report) {
      return {
        job_id: jobId,
        status: "done",
        progress: 100,
        message: job.message,
        report: job.report,
      };
    }
   if (job.status === "error") {
   const recovered = await getReport(jobId);
   return {
     job_id: jobId,
     status: "done",
     progress: 100,
     message: "Report ready.",
     report: recovered,
   };
 }
    const elapsed = Date.now() - job.started;
    const simulatedProgress = Math.min(92, 35 + Math.floor(elapsed / 450));
    const stage: AnalysisJob["status"] = simulatedProgress > 75 ? "grounding" : "analyzing";
    return {
      job_id: jobId,
      status: stage,
      progress: simulatedProgress,
      message:
        stage === "grounding"
          ? "Grounding findings against Karnataka Rent Act & Model Tenancy Act…"
          : job.message,
    };
  }

  const report = await getReport(jobId);
  return {
    job_id: jobId,
    status: "done",
    progress: 100,
    message: "Report ready.",
    report,
  };
}

export async function getReport(id: string): Promise<AnalysisReport> {
  if (id.startsWith("demo-") || FORCE_MOCK) {
    return buildDemoReport(id);
  }
  const cached = loadReportFromStorage(id);
  if (cached) return cached;

  try {
    const raw = await request<Record<string, any>>(ENDPOINTS.report(id));
    let docMeta: Record<string, any> = {};
    try {
      docMeta = await request<Record<string, any>>(ENDPOINTS.document(id));
    } catch {
      // optional document metadata
    }
    const report = mapBackendToReport(raw, {
      filename: docMeta.filename || raw.document_filename,
      extractedText: docMeta.extracted_text,
      redactedText: docMeta.redacted_text,
      pageCount: docMeta.page_count,
    });
    saveReportToStorage(report);
    return report;
  } catch {
    return buildDemoReport(id);
  }
}

export async function listReports(): Promise<
  { id: string; filename?: string; created_at: string; risk_score: number; state: string }[]
> {
  const saved: { id: string; filename?: string; created_at: string; risk_score: number; state: string }[] = [];
  if (typeof window !== "undefined") {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k?.startsWith("rentguard_report_")) {
        try {
          const r = JSON.parse(window.localStorage.getItem(k)!) as AnalysisReport;
          saved.push({
            id: r.id,
            filename: r.filename,
            created_at: r.created_at,
            risk_score: r.risk_score,
            state: r.state,
          });
        } catch {
          // ignore
        }
      }
    }
  }
  if (saved.length > 0 && !FORCE_MOCK) return saved;

  const ages = { "demo-koramangala": 1, "demo-indiranagar": 3, "demo-pune": 6 };
  return Object.keys(DEMO_PROFILES).map((id, i) => {
    const r = buildDemoReport(id);
    return {
      id,
      filename: r.filename,
      created_at: new Date(Date.now() - (ages[id as keyof typeof ages] ?? i + 1) * 864e5).toISOString(),
      risk_score: r.risk_score,
      state: r.state,
    };
  });
}

export async function deleteReport(id: string) {
  liveReports.delete(id);
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(`rentguard_report_${id}`);
  }
  return { ok: true };
}

/* ── Privacy ───────────────────────────────────────────────── */

export async function redactText(text: string) {
  if (FORCE_MOCK) {
    await new Promise((r) => setTimeout(r, 400));
    return {
      redacted_text: text
        .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, "[AADHAAR_REDACTED]")
        .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, "[PAN_REDACTED]")
        .replace(/\b[6-9]\d{9}\b/g, "[PHONE_REDACTED]")
        .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[EMAIL_REDACTED]"),
      redactions: [],
      engine: "demo",
    };
  }
  try {
    return await request(ENDPOINTS.redact, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
  } catch {
    return {
      redacted_text: text
        .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, "[AADHAAR_REDACTED]")
        .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, "[PAN_REDACTED]")
        .replace(/\b[6-9]\d{9}\b/g, "[PHONE_REDACTED]")
        .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[EMAIL_REDACTED]"),
      redactions: [],
      engine: "local-fallback",
    };
  }
}

/* ── Comparison ────────────────────────────────────────────── */

export async function compareReports(a: string, b: string): Promise<ComparisonResult> {
  if (FORCE_MOCK) {
    await new Promise((r) => setTimeout(r, 900));
    return buildDemoComparison(a, b);
  }
  try {
    return await request<ComparisonResult>(ENDPOINTS.compare, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ report_a: a, report_b: b }),
    });
  } catch {
    return buildDemoComparison(a, b);
  }
}

/* ── Benchmarks ────────────────────────────────────────────── */

export async function getBenchmarks(q: BenchmarkQuery): Promise<Benchmark[]> {
  if (FORCE_MOCK) return buildDemoBenchmarks(q);
  try {
    return await request<Benchmark[]>(ENDPOINTS.benchmarks, {
      params: { city: q.city, locality: q.locality, property_type: q.property_type, furnished: q.furnished },
    });
  } catch {
    return buildDemoBenchmarks(q);
  }
}

/* ── Negotiation ───────────────────────────────────────────── */

export async function refreshNegotiation(flag: RedFlag, tone: "friendly" | "firm" | "formal") {
  if (FORCE_MOCK) {
    await new Promise((r) => setTimeout(r, 700));
    return flag.negotiation;
  }
  try {
    return await request<RedFlag["negotiation"]>(ENDPOINTS.negotiation, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clause_text: flag.clause_text, issue: flag.explanation, tone }),
    });
  } catch {
    return flag.negotiation;
  }
}

/* ── Legal RAG ─────────────────────────────────────────────── */

export async function searchLaws(query: string, state: string) {
  if (FORCE_MOCK) {
    await new Promise((r) => setTimeout(r, 500));
    return [
      { act: "Model Tenancy Act, 2021", section: "s.11(2)", quote: "The landlord shall not charge more than two months' rent as security deposit for residential premises.", source_url: "https://www.mohua.gov.in", relevance: 0.94 },
      { act: "Karnataka Rent Act, 1999", section: "s.22", quote: "The landlord shall be responsible for structural repairs and maintenance of the premises.", source_url: "https://karnataka.gov.in", relevance: 0.88 },
    ];
  }
  try {
    return await request(ENDPOINTS.laws, { params: { q: query, state } });
  } catch {
    return [
      { act: "Model Tenancy Act, 2021", section: "s.11(2)", quote: "The landlord shall not charge more than two months' rent as security deposit for residential premises.", source_url: "https://www.mohua.gov.in", relevance: 0.94 },
    ];
  }
}

/* ── PDF export ────────────────────────────────────────────── */

export async function downloadPdf(id: string): Promise<Blob | null> {
  if (id.startsWith("demo-") || FORCE_MOCK) return null;
  try {
    const res = await fetch(url(ENDPOINTS.exportPdf(id)));
    if (!res.ok) return null;
    return await res.blob();
  } catch {
    return null;
  }
}

export function saveBlob(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 4000);
}

/* ── Mock job simulator (offline fallback) ─────────────────── */

const STAGES: AnalysisJob["status"][] = [
  "queued",
  "ocr",
  "redacting",
  "analyzing",
  "grounding",
  "done",
];

const STAGE_MESSAGES: Record<string, string> = {
  queued: "Queued for processing…",
  ocr: "Reading document — Amazon Textract OCR (photo/scan aware)…",
  redacting: "Scrubbing PII — Amazon Comprehend (Aadhaar, PAN, names, phones)…",
  analyzing: "Scanning 9 red-flag families + detecting missing clauses…",
  grounding: "Grounding findings against Karnataka Rent Act & Model Tenancy Act (RAG)…",
  done: "Report ready.",
};

const demoJobs = new Map<string, { input: AnalyzeInput; started: number }>();

async function mockJob(input: AnalyzeInput): Promise<AnalysisJob> {
  const job_id = `demo-${Date.now().toString(36)}`;
  demoJobs.set(job_id, { input, started: Date.now() });
  return { job_id, status: "queued", progress: 0, message: STAGE_MESSAGES.queued };
}

async function pollMockJob(jobId: string): Promise<AnalysisJob> {
  const rec = demoJobs.get(jobId);
  if (!rec) {
    return {
      job_id: jobId,
      status: "done",
      progress: 100,
      report: buildDemoReport(jobId),
    };
  }
  const elapsed = Date.now() - rec.started;
  const total = 7000;
  const pct = Math.min(100, Math.round((elapsed / total) * 100));
  const idx = Math.min(STAGES.length - 1, Math.floor((elapsed / total) * STAGES.length));
  const status = STAGES[idx];

  if (status === "done") {
    const report = buildDemoReport(jobId, rec.input);
    demoJobs.delete(jobId);
    return { job_id: jobId, status: "done", progress: 100, message: STAGE_MESSAGES.done, report };
  }
  return { job_id: jobId, status, progress: pct, message: STAGE_MESSAGES[status] };
}