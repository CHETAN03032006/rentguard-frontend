"use client";

import { motion } from "framer-motion";
import { Landmark, TrendingUp, TrendingDown, Minus, AlertCircle } from "lucide-react";
import { cn, formatINR } from "@/lib/utils";
import type { AnalysisReport } from "@/lib/types";

/** Extracted key terms table — the "at a glance" numbers of the deal. */
export function KeyTermsTable({ terms }: { terms: AnalysisReport["key_terms"] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/8 bg-white/[0.03] px-5 py-3.5">
        <h3 className="text-[14px] font-semibold text-white">Key terms extracted</h3>
        <span className="font-mono text-[10.5px] text-white/30">{terms.length} fields</span>
      </div>
      <div className="divide-y divide-white/6">
        {terms.map((t, i) => (
          <motion.div
            key={t.label}
            initial={{ opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: Math.min(i * 0.025, 0.4), duration: 0.35 }}
            className="flex items-center justify-between gap-4 px-5 py-3"
          >
            <span className="text-[12.8px] text-white/50">{t.label}</span>
            <span className="flex items-center gap-2 text-right">
              <span
                className={cn(
                  "tnum text-[13px] font-medium",
                  t.status === "bad"
                    ? "text-rose-200"
                    : t.status === "warn"
                    ? "text-amber-200"
                    : "text-emerald-200"
                )}
              >
                {t.value}
              </span>
              <span
                className={cn(
                  "h-1.5 w-1.5 shrink-0 rounded-full",
                  t.status === "bad"
                    ? "bg-rose-400"
                    : t.status === "warn"
                    ? "bg-amber-300"
                    : "bg-emerald-400"
                )}
              />
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/** Fair rent / deposit benchmark card with verdict. */
export function BenchmarkCard({ report }: { report: AnalysisReport }) {
  const b = report.benchmark;
  const v = report.benchmark_verdict;
  if (!b) return null;

  const Arrow = ({ dir }: { dir?: "below" | "fair" | "above" }) => {
    if (dir === "above") return <TrendingUp size={13} className="text-rose-300" />;
    if (dir === "below") return <TrendingDown size={13} className="text-emerald-300" />;
    return <Minus size={13} className="text-amber-300" />;
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
      <div className="flex items-center gap-2 border-b border-white/8 bg-white/[0.03] px-5 py-3.5">
        <Landmark size={14.5} className="text-teal-300" />
        <h3 className="text-[14px] font-semibold text-white">Fair-rent benchmark</h3>
        <span className="ml-auto font-mono text-[10.5px] text-white/30">
          {b.sample_size ? `${b.sample_size} listings · ` : ""}
          {b.as_of ?? ""}
        </span>
      </div>

      <div className="grid gap-px bg-white/6 sm:grid-cols-3">
        {[
          {
            label: "Local median rent",
            value: formatINR(b.monthly_rent_inr),
            sub: `${b.locality}, ${b.city}`,
            dir: v?.rent,
          },
          {
            label: "Typical deposit",
            value: formatINR(b.deposit_inr),
            sub: `${b.deposit_months} months`,
            dir: v?.deposit,
          },
          {
            label: "Typical maintenance",
            value: formatINR(b.maintenance_inr),
            sub: "per month",
          },
        ].map((cell) => (
          <div key={cell.label} className="bg-ink-900/85 p-5">
            <div className="label flex items-center gap-1.5">
              {cell.dir && <Arrow dir={cell.dir} />}
              {cell.label}
            </div>
            <div className="tnum mt-2 text-[22px] font-semibold text-white">
              {cell.value}
            </div>
            <div className="mt-1 text-[11.5px] text-white/40">{cell.sub}</div>
          </div>
        ))}
      </div>

      {v?.note && (
        <div className="flex items-start gap-2.5 border-t border-white/8 bg-black/25 px-5 py-4">
          <AlertCircle size={14} className="mt-0.5 shrink-0 text-amber-300/80" />
          <p className="text-[12.8px] leading-relaxed text-white/55">{v.note}</p>
        </div>
      )}

      <div className="border-t border-white/8 px-5 py-3 text-[11px] text-white/30">
        Source: {b.source}
      </div>
    </div>
  );
}

/** Category-by-category score bars. */
export function ScoreBreakdown({ report }: { report: AnalysisReport }) {
  const rows = [...report.score_breakdown].sort((a, b) => b.score - a.score);
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
      <h3 className="text-[14px] font-semibold text-white">Score by category</h3>
      <p className="mt-1 text-[12.3px] text-white/40">
        0 = fair · 100 = worst possible terms
      </p>
      <div className="mt-5 space-y-3">
        {rows.map((r, i) => {
          const color =
            r.score >= 80 ? "#F43F5E" : r.score >= 60 ? "#FB7185" : r.score >= 35 ? "#FBBF24" : "#34D399";
          return (
            <div key={r.category}>
              <div className="flex items-center justify-between gap-3 text-[12.3px]">
                <span className="truncate text-white/55">{r.category.replace(/_/g, " ")}</span>
                <span className="tnum shrink-0 font-medium" style={{ color }}>
                  {r.score}
                  {r.findings > 0 && (
                    <span className="ml-1.5 text-white/25">({r.findings})</span>
                  )}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/7">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${r.score}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full"
                  style={{ background: color, boxShadow: `0 0 12px ${color}88` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
