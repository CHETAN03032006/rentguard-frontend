"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, CheckCircle2, ZoomIn, ZoomOut, FileText, ChevronDown } from "lucide-react";
import { toLines, segmentLine, cn } from "@/lib/utils";
import { SEVERITY_META } from "@/lib/categories";
import type { RedFlag } from "@/lib/types";

/**
 * DocumentViewer — renders the (redacted) source text as a paper sheet and
 * lights up each flagged span in place. Clicking a highlight selects the flag;
 * selecting a flag in the rail scrolls the document to it.
 */
export default function DocumentViewer({
  text,
  flags,
  activeId,
  onSelect,
  filename,
  redactionCount,
}: {
  text: string;
  flags: RedFlag[];
  activeId: string | null;
  onSelect: (id: string) => void;
  filename?: string;
  redactionCount?: number;
}) {
  const [zoom, setZoom] = useState(1);
  const [filter, setFilter] = useState<"all" | "critical" | "high" | "medium">("all");
  const scroller = useRef<HTMLDivElement>(null);

  const lines = useMemo(() => toLines(text), [text]);

  const ranges = useMemo(() => {
    const visible = flags.filter(
      (f) => filter === "all" || f.severity === filter || (filter === "high" && f.severity === "critical")
    );
    return visible.map((f) => ({
      start: f.start,
      end: f.end,
      flagId: f.id,
      severity: f.severity,
    }));
  }, [flags, filter]);

  const byId = useMemo(() => new Map(flags.map((f) => [f.id, f])), [flags]);

  // Scroll the active flag into view inside the paper pane.
  useEffect(() => {
    if (!activeId || !scroller.current) return;
    const el = scroller.current.querySelector<HTMLElement>(`[data-flag="${activeId}"]`);
    if (el) {
      const top = el.offsetTop - scroller.current.clientHeight / 3;
      scroller.current.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  }, [activeId]);

  const counts = useMemo(() => {
    const c = { critical: 0, high: 0, medium: 0, low: 0 };
    flags.forEach((f) => (c[f.severity] += 1));
    return c;
  }, [flags]);

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-xl">
      {/* toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 bg-white/[0.03] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <FileText size={15} className="shrink-0 text-rose-300/80" />
          <span className="truncate text-[12.8px] font-medium text-white/75">
            {filename ?? "agreement.txt"}
          </span>
          {redactionCount ? (
            <span className="shrink-0 rounded-full border border-teal-300/25 bg-teal-300/[0.08] px-2 py-0.5 text-[10.5px] text-teal-200">
              {redactionCount} PII redacted
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 rounded-lg border border-white/10 bg-black/25 p-0.5 sm:flex">
            {(
              [
                ["all", "All"],
                ["critical", `Critical ${counts.critical}`],
                ["high", `High ${counts.high + counts.critical}`],
                ["medium", `Medium ${counts.medium}`],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={cn(
                  "rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
                  filter === k
                    ? "bg-teal-300/15 text-teal-100"
                    : "text-white/40 hover:text-white/75"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-black/25 p-0.5">
            <button
              onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(2)))}
              className="grid h-6 w-6 place-items-center rounded text-white/45 transition-colors hover:bg-white/8 hover:text-white"
              aria-label="Zoom out"
            >
              <ZoomOut size={13} />
            </button>
            <span className="tnum w-9 text-center text-[11px] text-white/45">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))}
              className="grid h-6 w-6 place-items-center rounded text-white/45 transition-colors hover:bg-white/8 hover:text-white"
              aria-label="Zoom in"
            >
              <ZoomIn size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* paper */}
      <div className="relative">
        <div
          ref={scroller}
          className="relative max-h-[70vh] overflow-y-auto overscroll-contain bg-gradient-to-b from-[#0b0d18] to-[#070810] p-4 sm:p-6"
        >
          {/* OCR scan sweep while reading */}
          <div
            className="pointer-events-none sticky top-0 z-20 -mb-24 h-24"
            style={{
              background:
                "linear-gradient(to bottom, rgba(94,234,212,0.10), transparent)",
              animation: "scan-line 6s cubic-bezier(0.4,0,0.2,1) infinite",
            }}
          />
          <div
            className="mx-auto max-w-3xl rounded-xl border border-white/8 bg-[#f7f4ec]/[0.97] p-5 shadow-[0_30px_70px_-30px_rgba(0,0,0,1)] sm:p-8"
            style={{ fontSize: `${13.2 * zoom}px` }}
          >
            {/* redaction bar */}
            <div className="mb-4 flex items-center justify-between border-b border-black/10 pb-2.5">
              <span className="font-doc text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-600">
                Redacted copy — safe to share
              </span>
              <span className="font-mono text-[10px] text-neutral-400">
                {lines.length} lines
              </span>
            </div>

            <div className="font-doc leading-[1.72] text-neutral-800">
              {lines.map((line, i) => {
                const segs = segmentLine(line, ranges);
                const isHeading = /^(CLAUSE|RENTAL|THIS AGREEMENT|IN WITNESS)/.test(line.text.trim());
                return (
                  <p
                    key={i}
                    className={cn(
                      isHeading && "mt-3 text-[1.02em] font-bold uppercase tracking-wide text-neutral-900",
                      !line.text.trim() && "h-3"
                    )}
                  >
                    {segs.map((s, j) =>
                      s.flagId ? (
                        <span
                          key={j}
                          data-flag={s.flagId}
                          data-severity={s.severity}
                          onClick={() => onSelect(s.flagId!)}
                          title={byId.get(s.flagId)?.title}
                          className={cn(
                            "clause-mark",
                            activeId === s.flagId && "is-active"
                          )}
                        >
                          {s.text}
                        </span>
                      ) : (
                        <span key={j}>{s.text || "\u00A0"}</span>
                      )
                    )}
                  </p>
                );
              })}

              {/* signature block */}
              <div className="mt-8 grid grid-cols-2 gap-8 border-t border-black/10 pt-6">
                {[0, 1].map((k) => (
                  <div key={k}>
                    <svg viewBox="0 0 140 34" className="h-8 w-full text-neutral-700">
                      <path
                        d="M6 26c8-16 14 4 20-6s10 12 16 2 10 10 16 0 10 8 16-2 10 6 16-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity="0.75"
                      />
                    </svg>
                    <div className="mt-1 h-px bg-neutral-400" />
                    <div className="mt-1.5 text-center font-doc text-[10.5px] uppercase tracking-[0.14em] text-neutral-500">
                      {k === 0 ? "Landlord" : "Tenant"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* legend */}
          <div className="mx-auto mt-4 flex max-w-3xl flex-wrap items-center justify-center gap-3">
            {(["critical", "high", "medium", "low"] as const).map((s) => (
              <span key={s} className="inline-flex items-center gap-1.5 text-[11px] text-white/40">
                <span
                  className={cn("h-2 w-4 rounded-sm", SEVERITY_META[s].bg, "border", SEVERITY_META[s].border)}
                />
                {SEVERITY_META[s].label}
              </span>
            ))}
            <span className="text-[11px] text-white/25">Tap any highlight</span>
          </div>
        </div>

        {/* mobile filter */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-white/8 bg-white/[0.02] px-3 py-2 no-scrollbar sm:hidden">
          {(
            [
              ["all", "All"],
              ["critical", "Critical"],
              ["high", "High"],
              ["medium", "Medium"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-[11.5px] transition-colors",
                filter === k
                  ? "border-teal-300/45 bg-teal-300/12 text-teal-100"
                  : "border-white/10 text-white/45"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Sticky rail card shown next to the document for the active flag. */
export function ActiveFlagCallout({
  flag,
  onClose,
}: {
  flag: RedFlag | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {flag && (
        <motion.div
          key={flag.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.32 }}
          className={cn(
            "rounded-2xl border p-5 backdrop-blur-xl",
            flag.severity === "critical"
              ? "border-rose-400/35 bg-rose-500/[0.08]"
              : flag.severity === "high"
              ? "border-rose-400/25 bg-rose-500/[0.05]"
              : "border-amber-300/25 bg-amber-400/[0.05]"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle
                size={15}
                className={SEVERITY_META[flag.severity].color}
              />
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
                {flag.clause_no ?? "Flagged clause"}
              </span>
            </div>
            <button
              onClick={onClose}
              className="rounded-md px-2 py-0.5 text-[11px] text-white/40 transition-colors hover:bg-white/8 hover:text-white"
            >
              Close
            </button>
          </div>
          <h4 className="mt-2.5 text-[15.5px] font-semibold leading-snug text-white">
            {flag.title}
          </h4>
          <p className="mt-2.5 text-[13px] leading-relaxed text-white/60">
            {flag.explanation}
          </p>
          {flag.impact_amount_inr !== undefined && (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5">
              <span className="tnum text-[19px] font-semibold text-rose-200">
                ₹{flag.impact_amount_inr.toLocaleString("en-IN")}
              </span>
              <span className="text-[11.8px] leading-tight text-white/45">
                {flag.impact_note}
              </span>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function VerdictStrip({
  score,
  bandLabel,
  bandColor,
  counts,
  missingCount,
}: {
  score: number;
  bandLabel: string;
  bandColor: string;
  counts: Record<string, number>;
  missingCount: number;
}) {
  const verdict =
    score < 35
      ? "Do not sign this agreement as drafted."
      : score < 55
      ? "Significant risks — renegotiate the critical clauses before signing."
      : score < 75
      ? "Mostly fair, but a few clauses need tightening."
      : "This agreement looks reasonably balanced.";

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold"
          style={{ borderColor: `${bandColor}55`, background: `${bandColor}14`, color: bandColor }}
        >
          {score < 55 ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
          {bandLabel} · {score}/100
        </div>
        <p className="text-[13.5px] text-white/60">{verdict}</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {[
          ["Critical", counts.critical ?? 0, "rose"],
          ["High", counts.high ?? 0, "rose"],
          ["Medium", counts.medium ?? 0, "amber"],
          ["Low", counts.low ?? 0, "emerald"],
          ["Missing clauses", missingCount, "slate"],
        ].map(([label, n, tone]) => (
          <div
            key={label as string}
            className="rounded-xl border border-white/8 bg-black/25 px-3 py-2.5"
          >
            <div
              className={cn(
                "tnum text-[20px] font-semibold leading-none",
                tone === "rose" && "text-rose-200",
                tone === "amber" && "text-amber-200",
                tone === "emerald" && "text-emerald-300",
                tone === "slate" && "text-white/70"
              )}
            >
              {n as number}
            </div>
            <div className="mt-1 text-[11px] text-white/40">{label as string}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
