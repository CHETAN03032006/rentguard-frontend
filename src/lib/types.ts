/**
 * RentGuard — shared API contract.
 * These mirror the shapes the FastAPI backend is expected to return.
 * If your backend names things differently, change them HERE only —
 * every component reads from these types.
 */

export type Severity = "low" | "medium" | "high" | "critical";

/** The nine red-flag families the scanner checks for. */
export type RedFlagCategory =
  | "deposit"
  | "lockin"
  | "escalation"
  | "notice_asymmetry"
  | "entry_rights"
  | "maintenance"
  | "eviction"
  | "hidden_charges"
  | "missing_clauses";

export type DocumentLanguage =
  | "en"
  | "hi"
  | "kn"
  | "mr"
  | "ta"
  | "te"
  | "bn"
  | "gu"
  | "mixed";

export type DocumentKind = "rental_agreement" | "pg_agreement" | "lease" | "leave_and_license";

/** One detected risk, anchored back to a span of the source text. */
export interface RedFlag {
  id: string;
  category: RedFlagCategory;
  severity: Severity;
  title: string;
  /** Verbatim clause text pulled from the OCR output. */
  clause_text: string;
  /** 0-based char offsets in the extracted text, used for in-document highlight. */
  start: number;
  end: number;
  page?: number;
  clause_no?: string;
  /** Plain-language "what this actually means for you". */
  explanation: string;
  /** Money at stake, when computable. */
  impact_amount_inr?: number;
  impact_note?: string;
  /** Grounded legal reference from the RAG layer. */
  legal_basis?: LegalCitation[];
  /** Ready-to-send negotiation output. */
  negotiation?: Negotiation;
}

export interface LegalCitation {
  act: string; // e.g. "Karnataka Rent Act, 1999"
  section: string; // e.g. "s. 31(2)"
  quote: string;
  source_url?: string;
  /** RAG retrieval confidence, 0–1 */
  relevance?: number;
}

export interface MissingClause {
  id: string;
  clause: string;
  why_it_matters: string;
  severity: Severity;
  suggested_text: string;
  legal_basis?: LegalCitation[];
}

export interface Negotiation {
  /** Short imperative ask, e.g. "Cut notice period to 1 month for both sides." */
  headline: string;
  /** Polite message ready to copy / WhatsApp to the landlord. */
  message: string;
  /** Replacement clause wording. */
  counter_clause: string;
  tone: "friendly" | "firm" | "formal";
  /** 0–1 chance the landlord accepts, per the model. */
  acceptance_likelihood?: number;
}

export interface CategoryScore {
  category: RedFlagCategory;
  score: number; // 0 (safe) – 100 (worst)
  findings: number;
}

export interface Benchmark {
  locality: string;
  city: string;
  property_type: string;
  monthly_rent_inr: number;
  deposit_months: number;
  deposit_inr: number;
  maintenance_inr: number;
  source: string;
  sample_size?: number;
  as_of?: string;
}

export interface PiiRedaction {
  kind: "aadhaar" | "pan" | "name" | "phone" | "email" | "address" | "bank_account";
  original_span: [number, number];
  replacement: string;
}

export interface OcrPage {
  page: number;
  text: string;
  confidence: number;
  language_detected?: DocumentLanguage;
  /** Textract block geometry, for drawing highlight boxes over the scan. */
  words?: { text: string; box: [number, number, number, number]; line: number }[];
}

export interface AnalysisReport {
  id: string;
  created_at: string;
  document_kind: DocumentKind;
  language: DocumentLanguage;
  state: string; // "Karnataka" | "Maharashtra" | ...
  locality?: string;
  filename?: string;
  page_count: number;
  pages: OcrPage[];
  /** Full extracted text with PII already replaced by tokens like [NAME_1]. */
  redacted_text: string;
  redactions: PiiRedaction[];

  risk_score: number; // 0–100, higher = safer
  risk_band: "safe" | "caution" | "risky" | "dangerous";
  score_breakdown: CategoryScore[];
  summary: string;
  summary_simple: string; // ELI5 mode

  red_flags: RedFlag[];
  missing_clauses: MissingClause[];

  key_terms: KeyTerm[];
  benchmark?: Benchmark;
  benchmark_verdict?: {
    rent: "below" | "fair" | "above";
    deposit: "below" | "fair" | "above";
    note: string;
  };
  landlord_questions: string[]; // checklist for first-time renters

  privacy: {
    redacted_before_llm: boolean;
    pii_found: number;
    encrypted_at_rest: boolean;
    auto_delete_after_days: number;
    delete_at?: string;
  };

  /** Set when the report came from bundled demo data. */
  is_mock?: boolean;
}

export interface KeyTerm {
  label: string;
  value: string;
  raw?: string;
  status?: "ok" | "warn" | "bad";
}

export interface ComparisonRow {
  term: string;
  a: string;
  b: string;
  winner: "a" | "b" | "tie";
  note?: string;
}

export interface ComparisonResult {
  id: string;
  label_a: string;
  label_b: string;
  score_a: number;
  score_b: number;
  rows: ComparisonRow[];
  recommendation: string;
  baseline_gaps: { side: "a" | "b"; missing: string[] };
}

export interface BenchmarkQuery {
  city: string;
  locality: string;
  property_type: "1BHK" | "2BHK" | "3BHK" | "PG Single" | "PG Double" | "PG Triple" | "Studio";
  furnished?: "unfurnished" | "semi" | "full";
}

export interface AnalysisJob {
  job_id: string;
  status: "queued" | "ocr" | "redacting" | "analyzing" | "grounding" | "done" | "error";
  progress: number; // 0–100
  message?: string;
  report?: AnalysisReport;
}

export interface HealthResponse {
  status: "ok" | "degraded";
  version?: string;
  services?: { textract?: boolean; comprehend?: boolean; rag?: boolean };
}
