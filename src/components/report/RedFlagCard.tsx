"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Copy,
  Check,
  Scale,
  MessageSquareQuote,
  FileEdit,
  Sparkles,
  ExternalLink,
  Wallet,
} from "lucide-react";
import { cn, copyToClipboard, formatINR } from "@/lib/utils";
import { CATEGORIES, SEVERITY_META } from "@/lib/categories";
import CategoryIcon from "@/components/ui/CategoryIcon";
import { SeverityBadge } from "@/components/ui/Badge";
import type { RedFlag } from "@/lib/types";

export default function RedFlagCard({
  flag,
  index,
  active,
  onActivate,
  defaultOpen = false,
}: {
  flag: RedFlag;
  index: number;
  active?: boolean;
  onActivate?: (id: string) => void;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const meta = CATEGORIES[flag.category];
  const sev = SEVERITY_META[flag.severity];

  return (
    <motion.div
      layout
      id={`flag-${flag.id}`}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.3) }}
      className={cn(
        "overflow-hidden rounded-2xl border backdrop-blur-xl transition-colors duration-300",
        active
          ? "border-teal-300/45 bg-teal-300/[0.045] shadow-[0_0_0_1px_rgba(94,234,212,0.25),0_20px_50px_-30px_rgba(94,234,212,0.5)]"
          : flag.severity === "critical"
          ? "border-rose-400/25 bg-rose-500/[0.035] hover:border-rose-400/45"
          : "border-white/10 bg-white/[0.028] hover:border-white/22"
      )}
    >
      {/* header */}
      <button
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) onActivate?.(flag.id);
        }}
        className="flex w-full items-start gap-3.5 p-4 text-left sm:p-5"
        aria-expanded={open}
      >
        <span
          className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border"
          style={{ borderColor: `${meta.accent}33`, background: `${meta.accent}12` }}
        >
          <CategoryIcon category={flag.category} size={16} />
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10.5px] text-white/30">
              {String(index + 1).padStart(2, "0")}
            </span>
            <SeverityBadge severity={flag.severity} />
            <span
              className="rounded-full border px-2 py-0.5 text-[10.5px] font-medium"
              style={{ borderColor: `${meta.accent}30`, color: `${meta.accent}dd`, background: `${meta.accent}0d` }}
            >
              {meta.short}
            </span>
            {flag.clause_no && (
              <span className="text-[11px] text-white/35">{flag.clause_no}</span>
            )}
          </span>
          <span className="mt-2 block text-[14.5px] font-semibold leading-snug text-white">
            {flag.title}
          </span>
          {flag.impact_amount_inr !== undefined && (
            <span className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] text-white/50">
              <Wallet size={12.5} className={sev.color} />
              <span className={cn("tnum font-semibold", sev.color)}>
                {formatINR(flag.impact_amount_inr)}
              </span>
              <span className="text-white/35">at stake</span>
            </span>
          )}
        </span>

        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/10 text-white/45"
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
            <div className="space-y-4 border-t border-white/8 p-4 sm:p-5">
              {/* clause text */}
              <div>
                <div className="label mb-2">What the agreement says</div>
                <blockquote
                  className={cn(
                    "relative rounded-xl border-l-2 bg-black/30 px-4 py-3 font-doc text-[13px] leading-relaxed text-white/70",
                    flag.severity === "critical"
                      ? "border-rose-400/70"
                      : flag.severity === "high"
                      ? "border-rose-400/50"
                      : flag.severity === "medium"
                      ? "border-amber-300/60"
                      : "border-emerald-400/50"
                  )}
                >
                  "{flag.clause_text}"
                </blockquote>
              </div>

              {/* plain language */}
              <div>
                <div className="label mb-2">In plain language</div>
                <p className="text-[13.5px] leading-relaxed text-white/65">
                  {flag.explanation}
                </p>
                {flag.impact_note && (
                  <p className="mt-2 text-[12.3px] text-white/40">↳ {flag.impact_note}</p>
                )}
              </div>

              {/* legal basis */}
              {flag.legal_basis && flag.legal_basis.length > 0 && (
                <div>
                  <div className="label mb-2 flex items-center gap-1.5">
                    <Scale size={12} className="text-teal-300" /> Legal basis
                    <span className="normal-case tracking-normal text-white/25">
                      · retrieved, not generated
                    </span>
                  </div>
                  <div className="space-y-2">
                    {flag.legal_basis.map((c, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-teal-300/18 bg-teal-300/[0.045] p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[12.5px] font-semibold text-teal-100">
                            {c.act} — {c.section}
                          </span>
                          {c.relevance !== undefined && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-teal-300/25 bg-black/25 px-2 py-0.5 font-mono text-[10.5px] text-teal-200/80">
                              <Sparkles size={9.5} /> {(c.relevance * 100).toFixed(0)}% match
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-[12.5px] italic leading-relaxed text-white/55">
                          "{c.quote}"
                        </p>
                        {c.source_url && (
                          <a
                            href={c.source_url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-[11.5px] text-teal-300/80 transition-colors hover:text-teal-200"
                          >
                            Source <ExternalLink size={10.5} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* negotiation */}
              {flag.negotiation && <NegotiationBlock flag={flag} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ───────────────── Negotiation block ───────────────── */

export function NegotiationBlock({ flag }: { flag: RedFlag }) {
  const n = flag.negotiation!;
  const [tab, setTab] = useState<"message" | "clause">("message");
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(text: string, key: string) {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    }
  }

  return (
    <div className="rounded-2xl border border-teal-300/20 bg-gradient-to-br from-teal-300/[0.07] to-transparent p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquareQuote size={14} className="text-teal-300" />
          <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-teal-100">
            Negotiation assistant
          </span>
        </div>
        {n.acceptance_likelihood !== undefined && (
          <span className="inline-flex items-center gap-2">
            <span className="text-[11px] text-white/40">Likely to accept</span>
            <span className="relative h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
              <motion.span
                initial={{ width: 0 }}
                whileInView={{ width: `${n.acceptance_likelihood * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-teal-400 to-teal-200"
              />
            </span>
            <span className="tnum text-[11.5px] font-semibold text-teal-300">
              {Math.round(n.acceptance_likelihood * 100)}%
            </span>
          </span>
        )}
      </div>

      <p className="mt-3 text-[13.5px] font-medium leading-snug text-white">
        {n.headline}
      </p>

      <div className="mt-3.5 flex items-center gap-1.5">
        {(
          [
            ["message", "Message", MessageSquareQuote],
            ["clause", "Counter-clause", FileEdit],
          ] as const
        ).map(([k, label, Icon]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all",
              tab === k
                ? "bg-teal-300/15 text-teal-100 ring-1 ring-teal-300/30"
                : "text-white/45 hover:bg-white/6 hover:text-white/80"
            )}
          >
            <Icon size={12.5} />
            {label}
          </button>
        ))}
        <span className="ml-auto rounded-full border border-white/10 px-2 py-0.5 text-[10.5px] capitalize text-white/40">
          {n.tone} tone
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          className="mt-3"
        >
          <div
            className={cn(
              "rounded-xl border border-white/10 bg-black/35 p-4 text-[13px] leading-relaxed text-white/75",
              tab === "clause" && "font-doc"
            )}
          >
            {tab === "message" ? n.message : n.counter_clause}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              onClick={() => copy(tab === "message" ? n.message : n.counter_clause, tab)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-all",
                copied === tab
                  ? "border-teal-300/50 bg-teal-300/15 text-teal-100"
                  : "border-white/12 bg-white/[0.04] text-white/65 hover:border-teal-300/40 hover:text-white"
              )}
            >
              {copied === tab ? <Check size={12.5} /> : <Copy size={12.5} />}
              {copied === tab ? "Copied" : `Copy ${tab === "message" ? "message" : "clause"}`}
            </button>
            {tab === "message" && (
              <a
                href={`https://wa.me/?text=${encodeURIComponent(n.message)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-emerald-400/[0.07] px-3 py-1.5 text-[12px] font-medium text-emerald-200 transition-all hover:bg-emerald-400/[0.14]"
              >
                Send on WhatsApp
              </a>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
