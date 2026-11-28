"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileQuestion, Copy, Check, Scale, Plus, Sparkles } from "lucide-react";
import { cn, copyToClipboard } from "@/lib/utils";
import { SEVERITY_META } from "@/lib/categories";
import { SeverityBadge } from "@/components/ui/Badge";
import type { MissingClause } from "@/lib/types";

/**
 * A missing clause is rendered as a "ghost slot" — a dashed outline where the
 * protection should have been — which fills in with suggested wording when
 * opened. Visually distinct from a red flag: absence, not presence.
 */
export default function MissingClauseCard({
  clause,
  index,
}: {
  clause: MissingClause;
  index: number;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copy() {
    const ok = await copyToClipboard(clause.suggested_text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.3) }}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-dashed backdrop-blur-xl transition-colors duration-300",
        open
          ? "border-teal-300/40 bg-teal-300/[0.04]"
          : "border-white/14 bg-white/[0.018] hover:border-rose-400/35 hover:bg-rose-500/[0.03]"
      )}
    >
      {/* absence marker */}
      <span
        className={cn(
          "absolute right-4 top-4 grid h-7 w-7 place-items-center rounded-full border transition-colors",
          open
            ? "border-teal-300/40 bg-teal-300/12 text-teal-200"
            : "border-white/12 bg-black/30 text-white/25"
        )}
      >
        <Plus size={14} className={open ? "rotate-45 transition-transform duration-300" : "transition-transform duration-300"} />
      </span>

      <button onClick={() => setOpen((o) => !o)} className="w-full p-4 pr-14 text-left sm:p-5 sm:pr-16" aria-expanded={open}>
        <div className="flex items-center gap-2">
          <FileQuestion size={14} className="text-white/40" />
          <span className="font-mono text-[10.5px] text-white/30">
            MISSING {String(index + 1).padStart(2, "0")}
          </span>
          <SeverityBadge severity={clause.severity} />
        </div>
        <h4 className="mt-2.5 text-[14.5px] font-semibold leading-snug text-white">
          {clause.clause}
        </h4>
        <p className="mt-2 text-[12.8px] leading-relaxed text-white/50">
          {clause.why_it_matters}
        </p>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-3 border-t border-dashed border-white/10 p-4 sm:p-5">
              <div className="label flex items-center gap-1.5">
                <Sparkles size={11} className="text-teal-300" /> Add this wording
              </div>
              <p className="rounded-xl border border-teal-300/18 bg-teal-300/[0.05] p-4 font-doc text-[13px] leading-relaxed text-white/75">
                {clause.suggested_text}
              </p>

              {clause.legal_basis && clause.legal_basis.length > 0 && (
                <div className="space-y-2">
                  {clause.legal_basis.map((c, i) => (
                    <div key={i} className="rounded-xl border border-white/8 bg-black/25 p-3">
                      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-teal-100">
                        <Scale size={11.5} />
                        {c.act} — {c.section}
                      </div>
                      <p className="mt-1.5 text-[12px] italic leading-relaxed text-white/50">
                        "{c.quote}"
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={copy}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-all",
                    copied
                      ? "border-teal-300/50 bg-teal-300/15 text-teal-100"
                      : "border-white/12 bg-white/[0.04] text-white/65 hover:border-teal-300/40 hover:text-white"
                  )}
                >
                  {copied ? <Check size={12.5} /> : <Copy size={12.5} />}
                  {copied ? "Copied" : "Copy clause text"}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Could we please add this clause to the agreement?\n\n${clause.suggested_text}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-emerald-400/[0.07] px-3 py-1.5 text-[12px] font-medium text-emerald-200 transition-all hover:bg-emerald-400/[0.14]"
                >
                  Ask landlord to add
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/** Aggregate "completeness" meter for the missing-clause section. */
export function CompletenessMeter({
  found,
  expected,
}: {
  found: number;
  expected: number;
}) {
  const pct = Math.round((found / Math.max(1, expected)) * 100);
  const color = pct >= 80 ? "#34D399" : pct >= 55 ? "#FBBF24" : "#FB7185";
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
      <div className="flex items-baseline justify-between">
        <span className="label">Agreement completeness</span>
        <span className="tnum text-[15px] font-semibold" style={{ color }}>
          {pct}%
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/8">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}66, ${color})`, boxShadow: `0 0 18px ${color}66` }}
        />
      </div>
      <p className="mt-3 text-[12.5px] leading-relaxed text-white/50">
        <span className="font-semibold text-white/80">{found}</span> of{" "}
        <span className="font-semibold text-white/80">{expected}</span> standard tenant
        protections are present.{" "}
        <span style={{ color }}>{expected - found} are missing entirely</span> — these
        are the clauses that determine whether you can ever recover your deposit.
      </p>
    </div>
  );
}
