"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  GitCompareArrows,
  ArrowLeft,
  CheckCircle2,
  Minus,
  Trophy,
  Loader2,
  Scale,
  AlertTriangle,
  FileQuestion,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import ScoreRing from "@/components/ui/ScoreRing";
import { compareReports, listReports, getReport } from "@/lib/api";
import { FAIR_BASELINE } from "@/lib/categories";
import { cn } from "@/lib/utils";
import type { AnalysisReport, ComparisonResult } from "@/lib/types";

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-white/[0.05]" />
          <div className="mt-6 h-40 animate-pulse rounded-2xl bg-white/[0.04]" />
          <div className="mt-4 h-64 animate-pulse rounded-2xl bg-white/[0.03]" />
        </div>
      }
    >
      <CompareInner />
    </Suspense>
  );
}

function CompareInner() {
  const sp = useSearchParams();
  const [rows, setRows] = useState<{ id: string; filename?: string; risk_score: number; state: string }[]>([]);
  const [a, setA] = useState<string>(sp?.get("a") ?? "");
  const [b, setB] = useState<string>(sp?.get("b") ?? "");
  const [baseline, setBaseline] = useState(true);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [reports, setReports] = useState<{ a?: AnalysisReport; b?: AnalysisReport }>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listReports()
      .then((r) => {
        setRows(r);
        setA((prev) => prev || r[0]?.id || "");
        setB((prev) => prev || r[1]?.id || "");
      })
      .catch(() => {});
  }, []);

  async function run() {
    if (!a || !b) return;
    setLoading(true);
    setResult(null);
    const [ra, rb] = await Promise.all([
      getReport(a).catch(() => undefined),
      getReport(b).catch(() => undefined),
    ]);
    setReports({ a: ra, b: rb });
    const res = await compareReports(a, b).catch(() => null);
    setResult(res);
    setLoading(false);
  }

  const winner = useMemo(() => {
    if (!result) return null;
    return result.score_b > result.score_a ? "b" : result.score_a > result.score_b ? "a" : "tie";
  }, [result]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-[12.5px] text-white/40 transition-colors hover:text-white/80"
      >
        <ArrowLeft size={14} /> Back to reports
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="mt-4"
      >
        <div className="flex items-center gap-3.5">
          <span className="grid h-11 w-11 place-items-center rounded-xl border border-teal-300/25 bg-teal-300/[0.08]">
            <GitCompareArrows size={20} className="text-teal-300" strokeWidth={1.9} />
          </span>
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-white sm:text-[34px]">
              Compare two offers
            </h1>
            <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-white/45">
              Two PGs, or a landlord's draft against our fair-agreement baseline.
              Term by term, with the clause that actually decides it.
            </p>
          </div>
        </div>
      </motion.div>

      {/* pickers */}
      <Card className="mt-8 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Picker label="Offer A" value={a} onChange={setA} rows={rows} tone="a" />
          <Picker label="Offer B" value={b} onChange={setB} rows={rows} tone="b" />
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-white/8 bg-black/20 p-4">
          <input
            type="checkbox"
            checked={baseline}
            onChange={(e) => setBaseline(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-teal-400"
          />
          <span>
            <span className="block text-[13px] font-medium text-white/85">
              Also check against the fair-agreement baseline
            </span>
            <span className="mt-1 block text-[12px] leading-relaxed text-white/45">
              {FAIR_BASELINE.length} terms drawn from the Model Tenancy Act, the Karnataka
              Rent Act and standard market practice — deposit caps, symmetric notice,
              entry on notice, actual utility tariffs and so on.
            </span>
          </span>
        </label>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button onClick={run} disabled={!a || !b || loading} loading={loading}>
            {!loading && <Scale size={15} />}
            {loading ? "Comparing…" : "Run comparison"}
          </Button>
          <Link href="/scan" className="text-[12.5px] text-white/45 transition-colors hover:text-teal-200">
            + Scan a new agreement first
          </Link>
        </div>
      </Card>

      {/* loading */}
      {loading && (
        <Card className="mt-6 flex items-center gap-3 p-8">
          <Loader2 size={18} className="animate-spin text-teal-300" />
          <div>
            <div className="text-[13.5px] font-medium text-white/85">
              Diffing clauses against the baseline…
            </div>
            <div className="mt-0.5 text-[12px] text-white/40">
              Matching terms, scoring asymmetry, checking missing protections
            </div>
          </div>
        </Card>
      )}

      {/* result */}
      {result && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-6 space-y-5"
        >
          {/* verdict */}
          <Card className="overflow-hidden">
            <div className="grid gap-px bg-white/6 sm:grid-cols-3">
              <SideCard
                tone="a"
                label={result.label_a}
                score={result.score_a}
                report={reports.a}
                isWinner={winner === "a"}
              />
              <div className="flex flex-col items-center justify-center gap-3 bg-ink-900/85 p-6">
                <Trophy size={20} className={winner === "tie" ? "text-white/40" : "text-teal-300"} />
                <div className="text-center">
                  <div className="label">Safer agreement</div>
                  <div className="mt-1.5 text-[16px] font-semibold text-white">
                    {winner === "tie" ? "Equally balanced" : winner === "a" ? "Offer A" : "Offer B"}
                  </div>
                  <div className="mt-1 text-[11.5px] text-white/40">
                    by {Math.abs(result.score_a - result.score_b)} points
                  </div>
                </div>
              </div>
              <SideCard
                tone="b"
                label={result.label_b}
                score={result.score_b}
                report={reports.b}
                isWinner={winner === "b"}
              />
            </div>
            <div className="flex items-start gap-2.5 border-t border-white/8 bg-black/20 px-5 py-4">
              <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-300/80" />
              <p className="text-[12.8px] leading-relaxed text-white/55">
                {result.recommendation}
              </p>
            </div>
          </Card>

          {/* term table */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/8 bg-white/[0.03] px-5 py-3.5">
              <h3 className="text-[14px] font-semibold text-white">Term by term</h3>
              <Badge tone="neutral">{result.rows.length} terms</Badge>
            </div>

            <div className="hidden grid-cols-[1.1fr_1fr_1fr] border-b border-white/8 bg-white/[0.02] text-[11px] uppercase tracking-[0.14em] text-white/35 sm:grid">
              <div className="px-5 py-2.5">Term</div>
              <div className="border-l border-white/6 px-4 py-2.5">Offer A</div>
              <div className="border-l border-white/6 px-4 py-2.5">Offer B</div>
            </div>

            {result.rows.map((r, i) => (
              <motion.div
                key={r.term}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}
                className="grid border-b border-white/6 text-[13px] last:border-0 sm:grid-cols-[1.1fr_1fr_1fr]"
              >
                <div className="px-5 py-3.5">
                  <div className="font-medium text-white/80">{r.term}</div>
                  {baseline && (
                    <div className="mt-1 text-[11.5px] text-white/35">
                      Fair: {FAIR_BASELINE.find((f) => f.term === r.term)?.fair ?? "—"}
                    </div>
                  )}
                </div>
                <div
                  className={cn(
                    "border-t border-white/6 px-5 py-3.5 sm:border-l sm:border-t-0 sm:px-4",
                    r.winner === "a" && "bg-teal-300/[0.06]"
                  )}
                >
                  <span className="inline-flex items-center gap-1.5 text-white/65">
                    {r.winner === "a" ? (
                      <CheckCircle2 size={12.5} className="shrink-0 text-teal-300" />
                    ) : r.winner === "tie" ? (
                      <Minus size={12.5} className="shrink-0 text-white/25" />
                    ) : (
                      <span className="h-3 w-3 shrink-0" />
                    )}
                    {r.a}
                  </span>
                </div>
                <div
                  className={cn(
                    "border-t border-white/6 px-5 py-3.5 sm:border-l sm:border-t-0 sm:px-4",
                    r.winner === "b" && "bg-teal-300/[0.06]"
                  )}
                >
                  <span className="inline-flex items-center gap-1.5 text-white/65">
                    {r.winner === "b" ? (
                      <CheckCircle2 size={12.5} className="shrink-0 text-teal-300" />
                    ) : r.winner === "tie" ? (
                      <Minus size={12.5} className="shrink-0 text-white/25" />
                    ) : (
                      <span className="h-3 w-3 shrink-0" />
                    )}
                    {r.b}
                  </span>
                </div>
                {r.note && (
                  <div className="col-span-full border-t border-white/6 bg-black/15 px-5 py-2.5 text-[11.8px] leading-relaxed text-white/35 sm:col-span-3">
                    {r.note}
                  </div>
                )}
              </motion.div>
            ))}
          </Card>

          {/* baseline gaps */}
          {baseline && (
            <div className="grid gap-4 sm:grid-cols-2">
              {(["a", "b"] as const).map((side) => {
                const gaps =
                  side === "a"
                    ? result.baseline_gaps.side === "a"
                      ? result.baseline_gaps.missing
                      : []
                    : result.baseline_gaps.side === "b"
                    ? result.baseline_gaps.missing
                    : [];
                return (
                  <Card key={side} className="p-5">
                    <div className="flex items-center gap-2">
                      <FileQuestion size={14} className="text-white/40" />
                      <h4 className="text-[13.5px] font-semibold text-white">
                        Missing from Offer {side.toUpperCase()}
                      </h4>
                    </div>
                    {gaps.length === 0 ? (
                      <p className="mt-3 text-[12.5px] text-emerald-300/80">
                        No baseline protections missing.
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-2">
                        {gaps.map((g) => (
                          <li key={g} className="flex items-start gap-2 text-[12.5px] text-white/55">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-400" />
                            {g}
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {/* empty state */}
      {!result && !loading && (
        <Card className="mt-6 p-12 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.03]">
            <Scale size={22} className="text-white/30" />
          </div>
          <h3 className="mt-5 text-[17px] font-semibold text-white">
            Pick two agreements to compare
          </h3>
          <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-white/45">
            Choose from your scanned reports above, or scan two offers first. The
            comparison shows which one is safer overall <em className="not-italic text-white/70">and</em>{" "}
            which specific clause decided it.
          </p>
          <div className="mt-6 flex justify-center gap-2.5">
            <Button href="/scan">
              <GitCompareArrows size={15} /> Scan two offers
            </Button>
            <Button href="/report/demo-koramangala" variant="outline">
              See a sample report
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function Picker({
  label,
  value,
  onChange,
  rows,
  tone,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows: { id: string; filename?: string; risk_score: number; state: string }[];
  tone: "a" | "b";
}) {
  return (
    <label className="block">
      <span
        className={cn(
          "mb-2 inline-flex items-center gap-2 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em]",
          tone === "a"
            ? "border-violet-400/30 bg-violet-400/10 text-violet-200"
            : "border-teal-300/30 bg-teal-300/10 text-teal-200"
        )}
      >
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-xl border border-white/12 bg-ink-900 px-3 text-[13px] text-white/85 outline-none transition-colors focus:border-teal-300/50"
      >
        <option value="" className="bg-ink-900">
          Select a report…
        </option>
        {rows.map((r) => (
          <option key={r.id} value={r.id} className="bg-ink-900">
            {r.filename ?? r.id} — {r.risk_score}/100 · {r.state}
          </option>
        ))}
      </select>
    </label>
  );
}

function SideCard({
  tone,
  label,
  score,
  report,
  isWinner,
}: {
  tone: "a" | "b";
  label: string;
  score: number;
  report?: AnalysisReport;
  isWinner: boolean;
}) {
  return (
    <div className="relative bg-ink-900/85 p-6">
      {isWinner && (
        <span className="absolute right-4 top-4 rounded-full border border-teal-300/40 bg-teal-300/12 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-teal-200">
          Safer
        </span>
      )}
      <div className="flex items-center gap-4">
        <ScoreRing score={score} size={92} stroke={8} label="" showBand={false} />
        <div className="min-w-0">
          <div
            className={cn(
              "text-[11px] font-semibold uppercase tracking-[0.16em]",
              tone === "a" ? "text-violet-300/70" : "text-teal-300/70"
            )}
          >
            Offer {tone.toUpperCase()}
          </div>
          <div className="mt-1 truncate text-[13.5px] font-medium text-white/85" title={label}>
            {label}
          </div>
        </div>
      </div>
      {report && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            ["Critical", report.red_flags.filter((f) => f.severity === "critical").length],
            ["High", report.red_flags.filter((f) => f.severity === "high").length],
            ["Missing", report.missing_clauses.length],
          ].map(([l, n]) => (
            <div key={l as string} className="rounded-lg border border-white/8 bg-black/25 px-2.5 py-2 text-center">
              <div className="tnum text-[16px] font-semibold text-white/85">{n as number}</div>
              <div className="mt-0.5 text-[10.5px] text-white/35">{l as string}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
