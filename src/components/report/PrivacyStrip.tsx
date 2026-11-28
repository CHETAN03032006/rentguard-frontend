"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  EyeOff,
  Lock,
  Trash2,
  ChevronDown,
  Fingerprint,
  Server,
  Cpu,
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import type { AnalysisReport } from "@/lib/types";

const KIND_LABEL: Record<string, string> = {
  aadhaar: "Aadhaar number",
  pan: "PAN",
  name: "Full name",
  phone: "Phone number",
  email: "Email address",
  address: "Home address",
  bank_account: "Bank account",
};

/**
 * PrivacyStrip — the "what about privacy?" answer, inline on every report.
 * Collapsed: three facts. Expanded: the actual redaction log with before/after.
 */
export default function PrivacyStrip({ report }: { report: AnalysisReport }) {
  const [open, setOpen] = useState(false);
  const p = report.privacy;

  return (
    <div className="overflow-hidden rounded-2xl border border-teal-300/20 bg-gradient-to-br from-teal-300/[0.06] to-transparent backdrop-blur-xl">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-5 py-4 text-left"
        aria-expanded={open}
      >
        <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-teal-300/30 bg-teal-300/[0.09]">
          <ShieldCheck size={16} className="text-teal-300" />
          <span
            className="absolute inset-0 rounded-xl border border-teal-300/40"
            style={{ animation: "pulse-ring 3.4s cubic-bezier(0.24,0,0.38,1) infinite" }}
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-semibold text-white">
            Privacy by design — {p.pii_found} personal fields were removed before analysis
          </span>
          <span className="mt-0.5 block truncate text-[12px] text-white/45">
            {p.redacted_before_llm ? "Redacted pre-LLM" : "Not redacted"} ·{" "}
            {p.encrypted_at_rest ? "AES-256 at rest" : "Unencrypted"} · auto-delete{" "}
            {formatDate(p.delete_at)}
          </span>
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/10 text-white/45"
        >
          <ChevronDown size={14} />
        </motion.span>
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
            <div className="space-y-4 border-t border-teal-300/15 p-5">
              {/* pipeline */}
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  {
                    icon: EyeOff,
                    t: "1 · Redact first",
                    d: "Amazon Comprehend PII detection replaces every name, Aadhaar, PAN, phone, email and address with a token before any text leaves your device's request.",
                  },
                  {
                    icon: Cpu,
                    t: "2 · Then analyse",
                    d: "The LLM only ever sees tokenised text. Clause analysis needs the terms, not your identity — so accuracy is unaffected.",
                  },
                  {
                    icon: Trash2,
                    t: "3 · Then delete",
                    d: `Source images are dropped right after OCR. The report auto-deletes after ${p.auto_delete_after_days} days, or instantly on demand.`,
                  },
                ].map((s) => (
                  <div
                    key={s.t}
                    className="rounded-xl border border-white/8 bg-black/25 p-4"
                  >
                    <s.icon size={15} className="text-teal-300" />
                    <div className="mt-2.5 text-[12.5px] font-semibold text-white/85">{s.t}</div>
                    <p className="mt-1.5 text-[11.8px] leading-relaxed text-white/45">{s.d}</p>
                  </div>
                ))}
              </div>

              {/* redaction log */}
              {report.redactions.length > 0 && (
                <div>
                  <div className="label mb-2.5 flex items-center gap-1.5">
                    <Fingerprint size={11.5} className="text-teal-300" /> Redaction log
                  </div>
                  <div className="overflow-hidden rounded-xl border border-white/8">
                    <div className="grid grid-cols-[1fr_1.4fr_1.4fr] bg-white/[0.04] px-4 py-2 text-[10.5px] uppercase tracking-[0.14em] text-white/35">
                      <span>Type</span>
                      <span>Found in document</span>
                      <span>Sent to model</span>
                    </div>
                    {report.redactions.map((r, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="grid grid-cols-[1fr_1.4fr_1.4fr] items-center gap-2 border-t border-white/6 bg-black/20 px-4 py-2.5 font-mono text-[11.5px]"
                      >
                        <span className="text-white/45">{KIND_LABEL[r.kind] ?? r.kind}</span>
                        <span className="truncate text-rose-300/45 line-through">
                          {"█".repeat(Math.min(18, Math.max(6, r.replacement.length)))}
                        </span>
                        <span className="truncate text-teal-300">{r.replacement}</span>
                      </motion.div>
                    ))}
                  </div>
                  <p className="mt-2 text-[11.5px] text-white/35">
                    Original values are never rendered in the browser and never logged.
                    The strikethrough column shows only the masked length.
                  </p>
                </div>
              )}

              {/* storage facts */}
              <div className="flex flex-wrap gap-2">
                {[
                  { icon: Lock, t: "AES-256 encryption at rest" },
                  { icon: Server, t: "No third-party analytics on reports" },
                  { icon: Trash2, t: `Auto-delete in ${p.auto_delete_after_days} days` },
                  { icon: EyeOff, t: "Images purged post-OCR" },
                ].map((f) => (
                  <span
                    key={f.t}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11.5px] text-white/55"
                    )}
                  >
                    <f.icon size={11.5} className="text-teal-300/80" />
                    {f.t}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
