"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Eraser,
  ScanSearch,
  Scale,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AnalysisJob } from "@/lib/types";

const STAGES = [
  { key: "queued", label: "Queued", icon: FileText, note: "Preparing your pages" },
  { key: "ocr", label: "Reading document", icon: Camera, note: "Amazon Textract · OCR across Devanagari, Kannada, Latin scripts" },
  { key: "redacting", label: "Redacting PII", icon: Eraser, note: "Amazon Comprehend · Aadhaar, PAN, names, phones, addresses → tokens" },
  { key: "analyzing", label: "Scanning red flags", icon: ScanSearch, note: "9 clause families + missing-clause diff against the fair baseline" },
  { key: "grounding", label: "Grounding in law", icon: Scale, note: "RAG retrieval over Karnataka Rent Act, Model Tenancy Act, DPDP Act" },
  { key: "done", label: "Report ready", icon: CheckCircle2, note: "Score, highlights and negotiation messages generated" },
] as const;

export default function AnalysisProgress({
  job,
  fileCount = 1,
}: {
  job: AnalysisJob | null;
  fileCount?: number;
}) {
  const currentIdx = job
    ? Math.max(0, STAGES.findIndex((s) => s.key === job.status))
    : 0;
  const pct = job?.progress ?? 0;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-2xl sm:p-10">
      {/* ambient sweep */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 animate-scan-line"
        style={{
          background:
            "linear-gradient(to bottom, transparent, rgba(94,234,212,0.07) 48%, rgba(94,234,212,0.14) 52%, transparent)",
        }}
      />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />

      <div className="relative">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="label">Analysing {fileCount} page{fileCount > 1 ? "s" : ""}</div>
            <h2 className="mt-2 text-[24px] font-semibold tracking-tight text-white sm:text-[28px]">
              {job?.message ?? "Preparing…"}
            </h2>
          </div>
          <div className="tnum text-[40px] font-semibold leading-none text-teal-300 sm:text-[48px]">
            {pct}
            <span className="text-[18px] font-normal text-white/30">%</span>
          </div>
        </div>

        {/* progress bar */}
        <div className="relative mt-6 h-2 overflow-hidden rounded-full bg-white/8">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              background: "linear-gradient(90deg, #14B8A6, #5EEAD4 60%, #99F6E4)",
              boxShadow: "0 0 22px rgba(94,234,212,0.7)",
            }}
            animate={{ width: `${Math.max(3, pct)}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
          <motion.div
            className="absolute inset-y-0 w-16"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)",
              left: `calc(${Math.max(3, pct)}% - 32px)`,
            }}
            animate={{ opacity: [0.2, 0.9, 0.2] }}
            transition={{ duration: 1.3, repeat: Infinity }}
          />
        </div>

        {/* stage timeline */}
        <ol className="mt-8 space-y-1">
          {STAGES.map((s, i) => {
            const done = i < currentIdx;
            const active = i === currentIdx;
            const Icon = s.icon;
            return (
              <li key={s.key}>
                <motion.div
                  animate={{ opacity: done || active ? 1 : 0.34 }}
                  transition={{ duration: 0.4 }}
                  className={cn(
                    "relative flex items-start gap-4 rounded-xl px-3 py-3 transition-colors",
                    active && "bg-teal-300/[0.06]"
                  )}
                >
                  {/* connector line */}
                  {i < STAGES.length - 1 && (
                    <span
                      className={cn(
                        "absolute left-[26px] top-[42px] h-[calc(100%-24px)] w-px",
                        done ? "bg-teal-300/45" : "bg-white/10"
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition-all duration-300",
                      done
                        ? "border-teal-300/40 bg-teal-300/15 text-teal-200"
                        : active
                        ? "border-teal-300/50 bg-teal-300/10 text-teal-200"
                        : "border-white/10 bg-white/[0.03] text-white/35"
                    )}
                  >
                    {active && (
                      <span
                        className="absolute inset-0 rounded-lg border border-teal-300/50"
                        style={{ animation: "pulse-ring 2s cubic-bezier(0.24,0,0.38,1) infinite" }}
                      />
                    )}
                    {done ? <CheckCircle2 size={15} /> : <Icon size={15} strokeWidth={1.9} />}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <div
                      className={cn(
                        "text-[13.5px] font-medium",
                        done ? "text-white/55 line-through decoration-teal-300/40" : active ? "text-white" : "text-white/40"
                      )}
                    >
                      {s.label}
                    </div>
                    <AnimatePresence initial={false}>
                      {active && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-1 overflow-hidden text-[12.3px] leading-relaxed text-white/45"
                        >
                          {s.note}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
