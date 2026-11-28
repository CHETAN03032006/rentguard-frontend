"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  FileDown,
  Printer,
  Share2,
  Trash2,
  AlertTriangle,
  FileQuestion,
  GraduationCap,
  ScrollText,
  GitCompareArrows,
  Copy,
  Check,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import ScoreRing from "@/components/ui/ScoreRing";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import CategoryIcon from "@/components/ui/CategoryIcon";
import DocumentViewer, {
  ActiveFlagCallout,
  VerdictStrip,
} from "@/components/report/DocumentViewer";
import RedFlagCard from "@/components/report/RedFlagCard";
import MissingClauseCard, {
  CompletenessMeter,
} from "@/components/report/MissingClauseCard";
import {
  KeyTermsTable,
  BenchmarkCard,
  ScoreBreakdown,
} from "@/components/report/KeyTerms";
import { Eli5Panel, LandlordChecklist } from "@/components/report/Eli5Panel";
import PrivacyStrip from "@/components/report/PrivacyStrip";
import { getReport, downloadPdf, saveBlob, deleteReport } from "@/lib/api";
import { bandForScore, CATEGORIES, CATEGORY_LIST } from "@/lib/categories";
import { cn, copyToClipboard, formatDate } from "@/lib/utils";
import type { AnalysisReport, RedFlagCategory } from "@/lib/types";

type Tab = "flags" | "document" | "missing" | "eli5" | "terms";

export default function ReportPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id ?? "demo-koramangala";

  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("flags");
  const [activeFlag, setActiveFlag] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState<RedFlagCategory | "all">("all");
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getReport(id)
      .then((r) => {
        if (alive) setReport(r);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  const flash = useCallback((m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2400);
  }, []);

  const band = report ? bandForScore(report.risk_score) : null;

  const counts = useMemo(() => {
    const c: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
    report?.red_flags.forEach((f) => (c[f.severity] += 1));
    return c;
  }, [report]);

  const filteredFlags = useMemo(() => {
    if (!report) return [];
    const list =
      catFilter === "all"
        ? report.red_flags
        : report.red_flags.filter((f) => f.category === catFilter);
    const order = { critical: 0, high: 1, medium: 2, low: 3 };
    return [...list].sort((a, b) => order[a.severity] - order[b.severity]);
  }, [report, catFilter]);

  const activeFlagObj = useMemo(
    () => report?.red_flags.find((f) => f.id === activeFlag) ?? null,
    [report, activeFlag]
  );

  const jumpToFlag = useCallback((fid: string) => {
    setActiveFlag(fid);
    setTab("flags");
    setTimeout(() => {
      document
        .getElementById(`flag-${fid}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }, []);

  async function handleExport() {
    if (!report) return;
    setExporting(true);
    const blob = await downloadPdf(report.id);
    if (blob) {
      saveBlob(blob, `RentGuard-${report.filename ?? report.id}.pdf`);
      flash("PDF downloaded");
    } else {
      // No backend PDF → use the print-optimised sheet.
      flash("Opening print view — choose “Save as PDF”");
      setTimeout(() => window.print(), 600);
    }
    setExporting(false);
  }

  async function handleShare() {
    const text = report
      ? `RentGuard report — ${report.filename ?? "agreement"}\nSafety score: ${report.risk_score}/100 (${band?.label})\n${counts.critical} critical · ${counts.high} high · ${report.missing_clauses.length} missing clauses\n\n${report.summary.slice(0, 400)}…`
      : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: "RentGuard report", text, url: location.href });
        return;
      } catch {
        /* user cancelled */
      }
    }
    const ok = await copyToClipboard(text);
    flash(ok ? "Report summary copied" : "Could not copy");
  }

  async function handleDelete() {
    if (!report) return;
    if (!confirm("Delete this report permanently? This cannot be undone.")) return;
    await deleteReport(report.id);
    flash("Report deleted");
    setTimeout(() => router.push("/dashboard"), 700);
  }

  if (loading) return <ReportSkeleton />;
  if (!report) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <AlertTriangle size={28} className="mx-auto text-rose-300" />
        <h1 className="mt-5 text-[24px] font-semibold text-white">Report not found</h1>
        <p className="mt-2 text-[14px] text-white/50">
          It may have auto-deleted. Scan the agreement again.
        </p>
        <Button href="/scan" className="mt-6">
          Scan an agreement
        </Button>
      </div>
    );
  }

  const TABS: { key: Tab; label: string; icon: typeof ScrollText; badge?: number }[] = [
    { key: "flags", label: "Red flags", icon: AlertTriangle, badge: report.red_flags.length },
    { key: "document", label: "Document", icon: ScrollText },
    { key: "missing", label: "Missing clauses", icon: FileQuestion, badge: report.missing_clauses.length },
    { key: "terms", label: "Terms & benchmarks", icon: GitCompareArrows },
    { key: "eli5", label: "Explain simply", icon: GraduationCap },
  ];

  return (
    <>
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
        {/* ── Top bar ─────────────────────────────────── */}
        <div className="no-print mb-7 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-[12.5px] text-white/40 transition-colors hover:text-white/80"
          >
            <ArrowLeft size={14} /> All reports
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleShare}>
              <Share2 size={13.5} /> Share
            </Button>
            <Button size="sm" variant="outline" onClick={handleExport} loading={exporting}>
              {!exporting && <FileDown size={13.5} />} PDF report
            </Button>
            <Button size="sm" variant="danger" onClick={handleDelete}>
              <Trash2 size={13.5} /> Delete
            </Button>
          </div>
        </div>

        {/* ── Header ──────────────────────────────────── */}
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="no-print mb-6"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral">{report.document_kind.replace(/_/g, " ")}</Badge>
            <Badge tone="neutral">{report.state}</Badge>
            <Badge tone="neutral">{report.language}</Badge>
            <Badge tone="neutral">{report.page_count} pages</Badge>
            {report.is_mock && <Badge tone="amber" dot>Demo data</Badge>}
            <span className="text-[11.5px] text-white/30">
              {formatDate(report.created_at)}
            </span>
          </div>
          <h1 className="mt-3 text-[26px] font-semibold tracking-tight text-white sm:text-[32px]">
            {report.filename ?? "Untitled agreement"}
          </h1>
          {report.locality && (
            <p className="mt-1 text-[13.5px] text-white/45">{report.locality}</p>
          )}
        </motion.header>

        {/* ── Score hero ──────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.06 }}
          className="no-print mb-6 grid gap-5 lg:grid-cols-[auto_1fr]"
        >
          <Card className="relative flex flex-col items-center justify-center gap-4 overflow-hidden p-7 sm:flex-row sm:p-8">
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                background: `radial-gradient(70% 70% at 50% 30%, ${band?.color}1f, transparent 70%)`,
              }}
            />
            <ScoreRing score={report.risk_score} size={196} />
            <div className="max-w-xs">
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[12px] font-semibold"
                style={{
                  borderColor: `${band?.color}55`,
                  background: `${band?.color}14`,
                  color: band?.color,
                }}
              >
                <ShieldCheck size={13} /> {band?.label}
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-white/55">
                {report.risk_score < 35
                  ? "This agreement is heavily weighted against you. Do not sign it as drafted."
                  : report.risk_score < 55
                  ? "Several clauses put you at real financial risk. Renegotiate before signing."
                  : report.risk_score < 75
                  ? "Broadly workable, but specific clauses need tightening."
                  : "This agreement is close to a fair baseline."}
              </p>
            </div>
          </Card>

          <div className="space-y-4">
            <VerdictStrip
              score={report.risk_score}
              bandLabel={band?.label ?? ""}
              bandColor={band?.color ?? "#FBBF24"}
              counts={counts}
              missingCount={report.missing_clauses.length}
            />
            <Card className="p-5">
              <div className="label mb-2.5">Analyst summary</div>
              <p className="text-[13.5px] leading-relaxed text-white/65">
                {report.summary}
              </p>
            </Card>
          </div>
        </motion.section>

        {/* ── Privacy strip ───────────────────────────── */}
        <div className="no-print mb-6">
          <PrivacyStrip report={report} />
        </div>

        {/* ── Category quick-filter ───────────────────── */}
        <div className="no-print mb-5 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          <FilterPill
            active={catFilter === "all"}
            onClick={() => setCatFilter("all")}
            label="All categories"
            count={report.red_flags.length}
          />
          {CATEGORY_LIST.filter((c) =>
            report.red_flags.some((f) => f.category === c.key)
          ).map((c) => (
            <FilterPill
              key={c.key}
              active={catFilter === c.key}
              onClick={() => setCatFilter(c.key)}
              label={c.short}
              accent={c.accent}
              icon={<CategoryIcon category={c.key} size={13} />}
              count={report.red_flags.filter((f) => f.category === c.key).length}
            />
          ))}
        </div>

        {/* ── Tabs ────────────────────────────────────── */}
        <div className="no-print sticky top-16 z-30 -mx-4 mb-6 border-y border-white/8 bg-ink-950/80 px-4 backdrop-blur-xl sm:-mx-6 sm:px-6">
          <div className="flex gap-1 overflow-x-auto py-2 no-scrollbar">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={cn(
                    "relative flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors",
                    active ? "text-white" : "text-white/45 hover:text-white/80"
                  )}
                >
                  <Icon size={14.5} strokeWidth={1.9} />
                  {t.label}
                  {t.badge !== undefined && t.badge > 0 && (
                    <span
                      className={cn(
                        "tnum rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                        active ? "bg-teal-300/20 text-teal-100" : "bg-white/8 text-white/40"
                      )}
                    >
                      {t.badge}
                    </span>
                  )}
                  {active && (
                    <motion.span
                      layoutId="report-tab"
                      className="absolute inset-0 -z-10 rounded-xl border border-teal-300/25 bg-teal-300/[0.08]"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Tab bodies ──────────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="no-print"
          >
            {tab === "flags" && (
              <div className="grid gap-5 xl:grid-cols-[1fr_400px]">
                <div className="space-y-3">
                  {filteredFlags.map((f, i) => (
                    <RedFlagCard
                      key={f.id}
                      flag={f}
                      index={i}
                      active={activeFlag === f.id}
                      onActivate={setActiveFlag}
                      defaultOpen={i === 0}
                    />
                  ))}
                  {filteredFlags.length === 0 && (
                    <Card className="p-8 text-center text-[13.5px] text-white/50">
                      No findings in this category.
                    </Card>
                  )}
                </div>

                {/* sticky rail */}
                <aside className="space-y-4 xl:sticky xl:top-32 xl:self-start">
                  <ActiveFlagCallout
                    flag={activeFlagObj}
                    onClose={() => setActiveFlag(null)}
                  />
                  <ScoreBreakdown report={report} />
                  <LandlordChecklist questions={report.landlord_questions.slice(0, 6)} compact />
                  <Button href="/compare" variant="outline" className="w-full">
                    <GitCompareArrows size={15} /> Compare with another offer
                  </Button>
                </aside>
              </div>
            )}

            {tab === "document" && (
              <div className="grid gap-5 xl:grid-cols-[1fr_400px]">
                <DocumentViewer
                  text={report.redacted_text}
                  flags={report.red_flags}
                  activeId={activeFlag}
                  onSelect={jumpToFlag}
                  filename={report.filename}
                  redactionCount={report.privacy.pii_found}
                />
                <aside className="space-y-4 xl:sticky xl:top-32 xl:self-start">
                  <ActiveFlagCallout
                    flag={activeFlagObj}
                    onClose={() => setActiveFlag(null)}
                  />
                  <Card className="p-5">
                    <div className="label mb-3">How to read this</div>
                    <ul className="space-y-2.5 text-[12.5px] leading-relaxed text-white/50">
                      <li>
                        <span className="text-white/80">Coloured underlines</span> mark
                        text the scanner flagged, in the exact place it appears.
                      </li>
                      <li>
                        <span className="text-white/80">Tap a highlight</span> to jump to
                        its full explanation, legal basis and negotiation message.
                      </li>
                      <li>
                        <span className="text-white/80">Black bars</span> are PII that was
                        removed before analysis — this copy is safe to send to your
                        parents or a friend.
                      </li>
                      <li>
                        <span className="text-white/80">Use the filters</span> top-right to
                        show only critical or high findings.
                      </li>
                    </ul>
                  </Card>
                  <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-4">
                    <div className="label mb-2">OCR confidence</div>
                    {report.pages.map((p) => (
                      <div key={p.page} className="mb-2 last:mb-0">
                        <div className="flex justify-between text-[11.5px] text-white/45">
                          <span>Page {p.page}</span>
                          <span className="tnum">{(p.confidence * 100).toFixed(1)}%</span>
                        </div>
                        <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/8">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-teal-500 to-teal-300"
                            style={{ width: `${p.confidence * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </aside>
              </div>
            )}

            {tab === "missing" && (
              <div className="grid gap-5 xl:grid-cols-[1fr_400px]">
                <div className="space-y-3">
                  {report.missing_clauses.map((m, i) => (
                    <MissingClauseCard key={m.id} clause={m} index={i} />
                  ))}
                </div>
                <aside className="space-y-4 xl:sticky xl:top-32 xl:self-start">
                  <CompletenessMeter
                    found={Math.max(0, 14 - report.missing_clauses.length)}
                    expected={14}
                  />
                  <Card className="p-5">
                    <div className="label mb-2.5">Why absence matters</div>
                    <p className="text-[12.8px] leading-relaxed text-white/55">
                      An unfair clause you can see is negotiable. A missing clause is
                      invisible until you need it — usually at move-out, when the
                      landlord decides your deposit isn't coming back and there's no
                      written timeline to point at.
                    </p>
                    <p className="mt-3 text-[12.8px] leading-relaxed text-white/55">
                      Each card above contains replacement wording you can paste
                      directly into the agreement and ask the landlord to initial.
                    </p>
                  </Card>
                </aside>
              </div>
            )}

            {tab === "terms" && (
              <div className="grid gap-5 lg:grid-cols-2">
                <KeyTermsTable terms={report.key_terms} />
                <div className="space-y-5">
                  <BenchmarkCard report={report} />
                  <ScoreBreakdown report={report} />
                </div>
              </div>
            )}

            {tab === "eli5" && (
              <div className="grid gap-5 xl:grid-cols-[1fr_400px]">
                <Eli5Panel report={report} />
                <aside className="space-y-4 xl:sticky xl:top-32 xl:self-start">
                  <LandlordChecklist questions={report.landlord_questions} />
                  <Card className="border-teal-300/20 bg-teal-300/[0.04] p-5">
                    <div className="label mb-2 text-teal-200/70">Show this to someone</div>
                    <p className="text-[12.8px] leading-relaxed text-white/60">
                      First rentals are hard to judge alone. Use the PDF export to send
                      this report to a parent, a friend who's rented before, or your
                      college housing cell — the redacted copy contains none of your
                      personal details.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-4 w-full"
                      onClick={handleExport}
                      loading={exporting}
                    >
                      {!exporting && <FileDown size={13.5} />} Export PDF
                    </Button>
                  </Card>
                </aside>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* ── Print-only sheet ────────────────────────── */}
        <PrintSheet report={report} bandLabel={band?.label ?? ""} counts={counts} />
      </div>

      {/* toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            className="no-print fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-xl border border-teal-300/30 bg-ink-900/95 px-4 py-2.5 text-[13px] text-teal-100 shadow-card backdrop-blur-xl"
          >
            <span className="flex items-center gap-2">
              <Check size={14} /> {toast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ───────────────────── pieces ───────────────────── */

function FilterPill({
  active,
  onClick,
  label,
  count,
  accent,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
  accent?: string;
  icon?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-all",
        active
          ? "border-teal-300/50 bg-teal-300/12 text-teal-100 shadow-[0_0_20px_-8px_rgba(94,234,212,0.8)]"
          : "border-white/10 bg-white/[0.025] text-white/50 hover:border-white/25 hover:text-white/85"
      )}
      style={active && accent ? { borderColor: `${accent}66`, background: `${accent}18` } : undefined}
    >
      {icon}
      {label}
      {count !== undefined && (
        <span className={cn("tnum text-[10.5px]", active ? "opacity-80" : "opacity-45")}>
          {count}
        </span>
      )}
    </button>
  );
}

function ReportSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6">
      <div className="flex items-center gap-3 text-[13.5px] text-white/45">
        <Loader2 size={16} className="animate-spin text-teal-300" />
        Loading report…
      </div>
      <div className="mt-8 grid gap-5 lg:grid-cols-[auto_1fr]">
        <div className="h-[240px] w-full animate-pulse rounded-2xl border border-white/8 bg-white/[0.03] lg:w-[420px]" />
        <div className="space-y-4">
          <div className="h-[120px] animate-pulse rounded-2xl border border-white/8 bg-white/[0.03]" />
          <div className="h-[100px] animate-pulse rounded-2xl border border-white/8 bg-white/[0.03]" />
        </div>
      </div>
      <div className="mt-6 space-y-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-[96px] animate-pulse rounded-2xl border border-white/8 bg-white/[0.03]"
            style={{ animationDelay: `${i * 120}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

/** Hidden on screen, rendered by the browser's print → Save as PDF. */
function PrintSheet({
  report,
  bandLabel,
  counts,
}: {
  report: AnalysisReport;
  bandLabel: string;
  counts: Record<string, number>;
}) {
  return (
    <div className="print-sheet hidden">
      <h1 style={{ fontSize: 22, marginBottom: 4 }}>RentGuard — Agreement Risk Report</h1>
      <p style={{ fontSize: 12, opacity: 0.7 }}>
        {report.filename} · {report.locality} · {report.state} · Generated{" "}
        {formatDate(report.created_at)}
      </p>
      <hr style={{ margin: "12px 0" }} />

      <h2 style={{ fontSize: 16 }}>Safety score: {report.risk_score}/100 — {bandLabel}</h2>
      <p style={{ fontSize: 12, lineHeight: 1.6 }}>
        {counts.critical} critical · {counts.high} high · {counts.medium} medium ·{" "}
        {report.missing_clauses.length} missing clauses
      </p>
      <p style={{ fontSize: 12.5, lineHeight: 1.65, marginTop: 8 }}>{report.summary}</p>

      <h2 style={{ fontSize: 16, marginTop: 18 }}>Red flags</h2>
      {report.red_flags.map((f, i) => (
        <div key={f.id} style={{ marginBottom: 12, fontSize: 12.5, lineHeight: 1.6 }}>
          <strong>
            {i + 1}. [{f.severity.toUpperCase()}] {f.title}
          </strong>{" "}
          ({f.clause_no})
          <br />
          <em>Clause: "{f.clause_text}"</em>
          <br />
          {f.explanation}
          {f.impact_amount_inr !== undefined && (
            <>
              <br />
              Amount at stake: ₹{f.impact_amount_inr.toLocaleString("en-IN")} — {f.impact_note}
            </>
          )}
          {f.legal_basis?.map((c, j) => (
            <span key={j}>
              <br />
              Legal basis: {c.act} {c.section} — "{c.quote}"
            </span>
          ))}
          {f.negotiation && (
            <>
              <br />
              Ask for: {f.negotiation.headline}
              <br />
              Message: "{f.negotiation.message}"
              <br />
              Counter-clause: "{f.negotiation.counter_clause}"
            </>
          )}
        </div>
      ))}

      <h2 style={{ fontSize: 16, marginTop: 18 }}>Missing clauses</h2>
      {report.missing_clauses.map((m, i) => (
        <div key={m.id} style={{ marginBottom: 10, fontSize: 12.5, lineHeight: 1.6 }}>
          <strong>
            {i + 1}. {m.clause}
          </strong>{" "}
          [{m.severity.toUpperCase()}]
          <br />
          {m.why_it_matters}
          <br />
          <em>Suggested wording: "{m.suggested_text}"</em>
        </div>
      ))}

      <h2 style={{ fontSize: 16, marginTop: 18 }}>Key terms</h2>
      <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
        <tbody>
          {report.key_terms.map((t) => (
            <tr key={t.label}>
              <td style={{ padding: "4px 8px 4px 0", borderBottom: "1px solid #eee" }}>
                {t.label}
              </td>
              <td style={{ padding: "4px 0", borderBottom: "1px solid #eee", fontWeight: 600 }}>
                {t.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {report.benchmark && (
        <>
          <h2 style={{ fontSize: 16, marginTop: 18 }}>Fair-rent benchmark</h2>
          <p style={{ fontSize: 12.5, lineHeight: 1.6 }}>
            {report.benchmark.locality}, {report.benchmark.city} — median rent ₹
            {report.benchmark.monthly_rent_inr.toLocaleString("en-IN")}, typical deposit ₹
            {report.benchmark.deposit_inr.toLocaleString("en-IN")} (
            {report.benchmark.deposit_months} months), maintenance ₹
            {report.benchmark.maintenance_inr.toLocaleString("en-IN")}.{" "}
            {report.benchmark_verdict?.note}
          </p>
        </>
      )}

      <h2 style={{ fontSize: 16, marginTop: 18 }}>Questions to ask the landlord</h2>
      <ol style={{ fontSize: 12.5, lineHeight: 1.7, paddingLeft: 18 }}>
        {report.landlord_questions.map((q, i) => (
          <li key={i}>{q}</li>
        ))}
      </ol>

      <hr style={{ margin: "16px 0" }} />
      <p style={{ fontSize: 11, opacity: 0.65, lineHeight: 1.55 }}>
        Privacy: {report.privacy.pii_found} personal fields were redacted before analysis.
        Document auto-deletes {formatDate(report.privacy.delete_at)}. Educational tool —
        not legal advice.
      </p>
    </div>
  );
}
