"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap,
  CheckSquare,
  Square,
  Copy,
  Check,
  MessageCircleQuestion,
  Sparkles,
} from "lucide-react";
import { cn, copyToClipboard } from "@/lib/utils";
import { SEVERITY_META } from "@/lib/categories";
import type { AnalysisReport } from "@/lib/types";

/**
 * ELI5 mode — short numbered points, zero jargon, plus a tickable checklist of
 * questions to ask the landlord before signing.
 */
export function Eli5Panel({ report }: { report: AnalysisReport }) {
  const paragraphs = report.summary_simple.split("\n").filter((p) => p.trim());
  const emojiFor = (sev: string) =>
    sev === "critical" ? "🔴" : sev === "high" ? "🟠" : sev === "medium" ? "🟡" : "🟢";

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-teal-300/20 bg-gradient-to-br from-teal-300/[0.07] to-transparent p-6 backdrop-blur-xl sm:p-8">
        <div className="flex items-center gap-2">
          <GraduationCap size={16} className="text-teal-300" />
          <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-teal-100">
            Explain like I'm new
          </span>
        </div>
        <div className="mt-5 space-y-4">
          {paragraphs.map((p, i) => {
            const numbered = /^\d+\./.test(p.trim());
            return (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04, duration: 0.4 }}
                className={cn(
                  "leading-relaxed",
                  i === 0
                    ? "text-[21px] font-semibold tracking-tight text-white sm:text-[25px]"
                    : numbered
                    ? "text-[14.5px] text-white/70"
                    : "text-[14px] text-white/60"
                )}
              >
                {p}
              </motion.p>
            );
          })}
        </div>
      </div>

      {/* severity legend in plain words */}
      <div className="grid gap-2 sm:grid-cols-4">
        {(["critical", "high", "medium", "low"] as const).map((s) => {
          const n = report.red_flags.filter((f) => f.severity === s).length;
          const words: Record<string, string> = {
            critical: "Stop — don't sign this",
            high: "Serious problem",
            medium: "Worth fixing",
            low: "Minor point",
          };
          return (
            <div
              key={s}
              className={cn(
                "rounded-xl border p-4 backdrop-blur-xl",
                SEVERITY_META[s].border,
                SEVERITY_META[s].bg
              )}
            >
              <div className="flex items-center gap-2">
                <span className="text-[15px]">{emojiFor(s)}</span>
                <span className={cn("tnum text-[20px] font-semibold", SEVERITY_META[s].color)}>
                  {n}
                </span>
              </div>
              <div className="mt-1.5 text-[12.5px] font-medium text-white/75">{words[s]}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Tickable "questions to ask the landlord" checklist with copy-all. */
export function LandlordChecklist({
  questions,
  compact = false,
}: {
  questions: string[];
  compact?: boolean;
}) {
  const [done, setDone] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState(false);

  const toggle = (i: number) =>
    setDone((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  async function copyAll() {
    const text = questions
      .map((q, i) => `${i + 1}. ${q}`)
      .join("\n");
    const ok = await copyToClipboard(
      `Hi, I've read through the agreement and have a few questions before signing:\n\n${text}\n\nThank you!`
    );
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 bg-white/[0.03] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <MessageCircleQuestion size={14.5} className="text-teal-300" />
          <h3 className="text-[14px] font-semibold text-white">
            Questions to ask before you sign
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="tnum text-[11.5px] text-white/35">
            {done.size}/{questions.length} asked
          </span>
          <button
            onClick={copyAll}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition-all",
              copied
                ? "border-teal-300/50 bg-teal-300/15 text-teal-100"
                : "border-white/12 bg-white/[0.04] text-white/60 hover:border-teal-300/40 hover:text-white"
            )}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "Copied" : "Copy all"}
          </button>
        </div>
      </div>

      {/* progress */}
      <div className="h-0.5 w-full bg-white/6">
        <motion.div
          className="h-full bg-gradient-to-r from-teal-400 to-teal-200"
          animate={{ width: `${(done.size / Math.max(1, questions.length)) * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <ul className={cn("divide-y divide-white/5", compact ? "" : "")}>
        {questions.map((q, i) => {
          const isDone = done.has(i);
          return (
            <li key={i}>
              <button
                onClick={() => toggle(i)}
                className="group flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors hover:bg-white/[0.025]"
              >
                <span
                  className={cn(
                    "mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition-all",
                    isDone
                      ? "border-teal-300/60 bg-teal-300/20 text-teal-200"
                      : "border-white/20 text-transparent group-hover:border-teal-300/45"
                  )}
                >
                  {isDone ? <CheckSquare size={13} /> : <Square size={13} />}
                </span>
                <span
                  className={cn(
                    "text-[13px] leading-relaxed transition-colors",
                    isDone ? "text-white/35 line-through" : "text-white/65"
                  )}
                >
                  {q}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex items-start gap-2 border-t border-white/8 bg-black/20 px-5 py-3">
        <Sparkles size={12.5} className="mt-0.5 shrink-0 text-teal-300/70" />
        <p className="text-[11.8px] leading-relaxed text-white/40">
          Ask these in writing — WhatsApp or email — so you have a record. If the
          landlord refuses to answer or refuses to put the answer in the agreement,
          that itself is the answer.
        </p>
      </div>
    </div>
  );
}
