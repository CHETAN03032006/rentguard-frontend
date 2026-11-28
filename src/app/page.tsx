"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ScanLine,
  ArrowRight,
  ShieldCheck,
  FileWarning,
  Languages,
  Scale,
  GitCompareArrows,
  Landmark,
  MessageSquareQuote,
  FileDown,
  Eye,
  Lock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import ScoreRing from "@/components/ui/ScoreRing";
import CategoryIcon from "@/components/ui/CategoryIcon";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { CATEGORY_LIST } from "@/lib/categories";
import { DEMO_TEXT } from "@/lib/mock";

export default function Home() {
  return (
    <div className="relative">
      <Hero />
      <LivePreview />
      <Categories />
      <MissingClauses />
      <LegalGrounding />
      <Multilingual />
      <Negotiation />
      <Privacy />
      <Compare />
      <CTA />
    </div>
  );
}

/* ───────────────────────────── HERO ───────────────────────────── */

function Hero() {
  return (
    <section className="relative mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
      <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge tone="teal" dot>
              Grounded in the Karnataka Rent Act &amp; Model Tenancy Act
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 text-[40px] font-semibold leading-[1.04] tracking-tight text-white sm:text-[58px] lg:text-[64px]"
          >
            <span className="text-gradient animate-text-gradient">Know exactly</span>
            <br />
            what you're signing
            <br />
            <span className="relative inline-block">
              before you sign it.
              <svg
                viewBox="0 0 420 22"
                className="absolute -bottom-2 left-0 h-4 w-full text-teal-300/70"
                aria-hidden
              >
                <path
                  d="M4 15C72 5 148 19 214 10S346 4 416 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  style={{
                    strokeDasharray: 460,
                    animation: "draw-stroke 2.2s ease-out 0.9s both",
                    ["--dash" as string]: 460,
                  }}
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-9 max-w-xl text-[15.5px] leading-relaxed text-white/55"
          >
            Snap your rental or PG agreement with your phone. RentGuard OCRs it,
            strips out your Aadhaar and name before any AI reads it, then scores
            it 0–100, highlights every unfair clause in the original document,
            tells you what's <em className="not-italic text-white/80">missing</em>,
            and writes the message you send back to the landlord.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Button href="/scan" size="lg" className="min-w-[210px]">
              <ScanLine size={17} strokeWidth={2.2} />
              Scan my agreement
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Button>
            <Button href="/report/demo-koramangala" size="lg" variant="outline">
              <Eye size={16} />
              See a sample report
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-[12.5px] text-white/40"
          >
            <span className="inline-flex items-center gap-1.5">
              <Lock size={13} className="text-teal-300/70" /> Encrypted at rest
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileWarning size={13} className="text-teal-300/70" /> Auto-deletes in 7 days
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Languages size={13} className="text-teal-300/70" /> हिन्दी · ಕನ್ನಡ · मराठी · English
            </span>
          </motion.div>
        </div>

        <HeroCard />
      </div>
    </section>
  );
}

/** The floating "verdict card" — the money shot for the hero. */
function HeroCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 34, rotateX: 8 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.95, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto w-full max-w-[520px] [perspective:1400px]"
    >
      {/* glow behind */}
      <div className="absolute -inset-8 -z-10 rounded-[32px] bg-teal-400/10 blur-3xl" />

      <Card className="overflow-hidden !rounded-3xl border-white/12 bg-gradient-to-b from-white/[0.09] to-white/[0.02] shadow-card">
        {/* window chrome */}
        <div className="flex items-center justify-between border-b border-white/8 bg-white/[0.03] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          </div>
          <span className="font-mono text-[10.5px] text-white/35">
            PG_Agreement_Koramangala.pdf · 2 pages · OCR 97.4%
          </span>
          <Badge tone="rose" dot>
            10 flags
          </Badge>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <ScoreRing score={41} size={168} label="Safety score" />

          <div>
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="rose">4 critical</Badge>
              <Badge tone="amber">4 high</Badge>
              <Badge tone="neutral">2 medium</Badge>
              <Badge tone="blue">8 missing clauses</Badge>
            </div>
            <p className="mt-3.5 text-[13.5px] leading-relaxed text-white/60">
              <span className="font-semibold text-rose-200">Do not sign as drafted.</span>{" "}
              ₹87,000 deposit refundable at the landlord's sole discretion, an
              11-month lock-in worth ₹1.88 lakh if you leave early, and the
              landlord may enter your room "at any time, with or without notice".
            </p>
            <div className="mt-4 rounded-xl border border-white/8 bg-black/25 p-3">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/35">
                <MessageSquareQuote size={12} className="text-teal-300" /> Ready to send
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-white/70">
                "Clause 6 gives you one month's notice but asks me for three.
                I'd like to make this symmetric — one month from either side…"
              </p>
            </div>
          </div>
        </div>

        {/* mini clause strip */}
        <div className="border-t border-white/8 bg-black/30 px-5 py-4">
          <div className="label mb-2.5">Clause 3 — Security deposit</div>
          <p className="font-doc text-[13px] leading-relaxed text-white/45">
            The Tenant shall pay an interest-free security deposit of{" "}
            <mark className="clause-mark" data-severity="critical">
              Rs. 87,000/- (equivalent to six months rent). The deposit shall be
              refunded at the sole discretion of the Landlord
            </mark>{" "}
            after deducting all amounts the Landlord considers payable…
          </p>
        </div>
      </Card>

      {/* floating stamps */}
      <motion.div
        animate={{ y: [0, -10, 0], rotate: [-11, -8, -11] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-4 -top-5 hidden rounded-lg border-2 border-rose-400/50 bg-rose-500/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-rose-200 backdrop-blur-sm sm:block"
        style={{ transform: "rotate(-11deg)" }}
      >
        High risk
      </motion.div>
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute -bottom-5 -left-3 hidden items-center gap-1.5 rounded-xl border border-white/12 bg-ink-900/90 px-3 py-2 text-[11.5px] text-white/70 backdrop-blur sm:flex"
      >
        <ShieldCheck size={13} className="text-teal-300" />
        7 PII fields redacted before analysis
      </motion.div>
    </motion.div>
  );
}

/* ─────────────────── LIVE PREVIEW (animated document) ─────────────────── */

function LivePreview() {
  const lines = DEMO_TEXT.split("\n").slice(18, 34);
  const hotspots = [2, 3, 6, 7, 8];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <Reveal>
        <SectionHead
          eyebrow="Clause-level highlights"
          title="Every risk, marked on the actual document"
          sub="Not a summary in a sidebar — the flagged words light up where they sit in your agreement, with a plain-language explanation of what they cost you."
        />
      </Reveal>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* paper */}
        <Reveal delay={0.05}>
          <div className="relative overflow-hidden rounded-2xl">
            <div className="paper-card relative rounded-2xl p-6 sm:p-9">
              {/* scan sweep */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-24 animate-scan-line"
                style={{
                  background:
                    "linear-gradient(to bottom, transparent, rgba(244,63,94,0.12) 45%, rgba(94,234,212,0.16) 52%, transparent)",
                }}
              />
              <div className="mb-5 flex items-center justify-between border-b border-black/10 pb-3">
                <span className="font-doc text-[13px] font-semibold uppercase tracking-[0.18em] text-neutral-700">
                  Rental / PG Agreement
                </span>
                <span className="font-mono text-[10.5px] text-neutral-500">Page 1 of 2</span>
              </div>
              <div className="space-y-1.5">
                {lines.map((l, i) => {
                  const hot = hotspots.includes(i);
                  return (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.04 * i, duration: 0.4 }}
                      className={`font-doc text-[12.8px] leading-relaxed ${
                        hot ? "" : "text-neutral-500"
                      }`}
                    >
                      {l || "\u00A0"}
                    </motion.p>
                  );
                })}
              </div>
              {/* overlay highlight for the deposit clause */}
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="absolute left-5 right-5 rounded-md border border-rose-400/60 bg-rose-400/12 px-2 py-1 shadow-[0_0_24px_-4px_rgba(244,63,94,0.6)]"
                style={{ top: "33%" }}
              >
                <span className="absolute -top-2.5 left-2 rounded bg-rose-500 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-white">
                  Clause 3 · Critical
                </span>
              </motion.div>
            </div>
          </div>
        </Reveal>

        {/* explanation rail */}
        <Reveal delay={0.12}>
          <Card className="sticky top-24 h-fit overflow-hidden">
            <div className="border-b border-white/8 bg-rose-500/[0.07] p-5">
              <div className="flex items-center gap-2">
                <AlertTriangle size={15} className="text-rose-300" />
                <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-rose-200">
                  Why this matters
                </span>
              </div>
              <h4 className="mt-3 text-[16px] font-semibold leading-snug text-white">
                6-month deposit, refundable at the landlord's "sole discretion"
              </h4>
            </div>
            <div className="space-y-4 p-5">
              <p className="text-[13.5px] leading-relaxed text-white/60">
                You hand over ₹87,000 and the agreement says the landlord decides
                whether any of it comes back, with deductions he alone defines. In
                practice this deposit is unrecoverable.
              </p>
              <div className="rounded-xl border border-white/8 bg-black/25 p-4">
                <div className="label">Money at stake</div>
                <div className="tnum mt-1 text-[26px] font-semibold text-rose-200">₹58,000</div>
                <p className="mt-1 text-[12px] text-white/45">
                  Shortfall vs. a fair 2-month deposit (₹29,000)
                </p>
              </div>
              <div className="rounded-xl border border-teal-300/20 bg-teal-300/[0.06] p-4">
                <div className="label text-teal-200/70">Legal basis</div>
                <p className="mt-2 text-[12.5px] font-medium text-white/80">
                  Model Tenancy Act, 2021 — s.11(2)
                </p>
                <p className="mt-1.5 text-[12.5px] italic leading-relaxed text-white/50">
                  "The landlord shall not charge more than two months' rent as
                  security deposit for residential premises."
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-teal-300/80">
                  <Sparkles size={11} /> 94% retrieval relevance
                </span>
              </div>
            </div>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}

/* ──────────────────────── SECTION HEADING ──────────────────────── */

function SectionHead({
  eyebrow,
  title,
  sub,
  align = "left",
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <div className="label">{eyebrow}</div>
      <h2 className="mt-3 text-[30px] font-semibold leading-[1.14] tracking-tight text-white sm:text-[38px]">
        {title}
      </h2>
      {sub && <p className="mt-4 text-[15px] leading-relaxed text-white/50">{sub}</p>}
    </div>
  );
}

/* ─────────────────────────── CATEGORIES ─────────────────────────── */

function Categories() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <Reveal>
        <SectionHead
          eyebrow="Nine red-flag families"
          title="What we check, clause by clause"
          sub="Each family is scored independently, so you see not just that an agreement is bad but exactly where it's bad."
        />
      </Reveal>

      <Stagger className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORY_LIST.map((c, i) => (
          <StaggerItem key={c.key}>
            <Card
              hover
              className="group h-full p-5"
              style={{ transitionDelay: `${i * 20}ms` }}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition-all duration-300 group-hover:scale-105"
                  style={{
                    borderColor: `${c.accent}33`,
                    background: `${c.accent}12`,
                    boxShadow: `0 0 0 0 ${c.ring}`,
                  }}
                >
                  <CategoryIcon category={c.key} size={17} />
                </span>
                <div>
                  <h3 className="text-[14.5px] font-semibold text-white">{c.label}</h3>
                  <p className="mt-1.5 text-[12.8px] leading-relaxed text-white/45">{c.blurb}</p>
                </div>
              </div>
              <div
                className="mt-4 h-px w-full origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                style={{ background: `linear-gradient(to right, ${c.accent}, transparent)` }}
              />
            </Card>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

/* ───────────────────────── MISSING CLAUSES ───────────────────────── */

function MissingClauses() {
  const items = [
    { t: "Deposit refund timeline", d: "No date anywhere in the document for when ₹87,000 comes back." },
    { t: "Itemised deduction list", d: "'All amounts the Landlord considers payable' is not a standard." },
    { t: "Right to quiet enjoyment", d: "Your core protection against interference — simply absent." },
    { t: "Move-in inventory", d: "No dated photos or furniture list, so every deposit dispute is unwinnable." },
    { t: "Force majeure / rent abatement", d: "Flood, fire or lockdown — you keep paying for a room you can't use." },
    { t: "Rent receipts", d: "No receipt obligation and no named UPI/bank account. Cash you can't prove." },
    { t: "Rent Authority forum", d: "Clause 12 makes the landlord's own decision 'final and binding'." },
    { t: "Tenant data protection", d: "He holds your Aadhaar with no duty to protect, limit or delete it." },
  ];
  return (
    <section className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <Reveal>
          <SectionHead
            eyebrow="Missing-clause detection"
            title={
              <>
                What's <span className="text-rose-300">absent</span> is often more
                dangerous than what's written
              </>
            }
            sub="A clever landlord doesn't add an unfair clause — he just leaves out the fair one. We diff your agreement against a fair-agreement baseline built from the Model Tenancy Act and tell you exactly which protections were quietly dropped, with replacement wording you can paste in."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/scan" variant="outline">
              <ScanLine size={15} /> Find what's missing in mine
            </Button>
          </div>
        </Reveal>

        <Stagger className="grid gap-2.5 sm:grid-cols-2">
          {items.map((it) => (
            <StaggerItem key={it.t}>
              <div className="group relative flex h-full items-start gap-3 rounded-xl border border-dashed border-white/12 bg-white/[0.02] p-4 transition-all duration-300 hover:border-rose-400/40 hover:bg-rose-500/[0.05]">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-rose-400/40 bg-rose-500/10 text-rose-300">
                  <span className="text-[11px] leading-none">!</span>
                </span>
                <div>
                  <h4 className="text-[13.5px] font-semibold text-white/90">{it.t}</h4>
                  <p className="mt-1 text-[12.3px] leading-relaxed text-white/45">{it.d}</p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ───────────────────────── LEGAL GROUNDING ───────────────────────── */

function LegalGrounding() {
  const acts = [
    { n: "Model Tenancy Act, 2021", s: "s.11(2) · s.12(3) · s.14(2) · s.37", d: "Deposit caps, symmetric notice, entry on notice, Rent Authority." },
    { n: "Karnataka Rent Act, 1999", s: "s.10 · s.21 · s.22", d: "Deposit refund, permitted eviction grounds, landlord's repair duty." },
    { n: "Maharashtra Rent Control Act, 1999", s: "s.7 · s.15 · s.24", d: "Unfair terms, entry/inspection limits, eviction procedure." },
    { n: "DPDP Act, 2023", s: "s.5 · s.8", d: "Purpose limitation and erasure of your Aadhaar and PAN." },
    { n: "Indian Contract Act, 1872", s: "s.23 · s.74", d: "Void terms and unenforceable penalty clauses." },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <Reveal>
        <SectionHead
          eyebrow="Retrieval-grounded, not hallucinated"
          title={
            <>
              Every claim cites the act, the section
              <span className="text-teal-300"> and the words</span>
            </>
          }
          sub="A RAG layer retrieves from the actual statutes and case summaries. Each finding shows its source, the quoted provision and a retrieval relevance score — so you can check us, and so your landlord can't hand-wave."
          align="center"
        />
      </Reveal>

      <Stagger className="mx-auto mt-12 grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {acts.map((a) => (
          <StaggerItem key={a.n}>
            <Card hover className="h-full p-5">
              <Scale size={16} className="text-teal-300/80" />
              <h4 className="mt-3 text-[14px] font-semibold text-white">{a.n}</h4>
              <p className="mt-1.5 font-mono text-[11px] text-teal-200/60">{a.s}</p>
              <p className="mt-2.5 text-[12.6px] leading-relaxed text-white/45">{a.d}</p>
            </Card>
          </StaggerItem>
        ))}
        <StaggerItem>
          <Card className="h-full border-teal-300/20 bg-gradient-to-br from-teal-300/[0.08] to-transparent p-5">
            <Sparkles size={16} className="text-teal-300" />
            <h4 className="mt-3 text-[14px] font-semibold text-white">Citation card</h4>
            <div className="mt-3 rounded-lg border border-white/8 bg-black/30 p-3">
              <p className="text-[11.5px] italic leading-relaxed text-white/60">
                "The landlord shall not charge more than two months' rent as
                security deposit…"
              </p>
              <div className="mt-2 flex items-center justify-between text-[10.5px]">
                <span className="text-white/40">MTA 2021 · s.11(2)</span>
                <span className="text-teal-300">0.94 rel.</span>
              </div>
            </div>
          </Card>
        </StaggerItem>
      </Stagger>
    </section>
  );
}

/* ─────────────────────────── MULTILINGUAL ─────────────────────────── */

function Multilingual() {
  const samples = [
    { lang: "English", txt: "The Tenant shall serve three (3) months written notice before vacating." },
    { lang: "हिन्दी", txt: "किरायेदार को मकान खाली करने से पूर्व तीन (3) माह का लिखित नोटिस देना होगा।" },
    { lang: "ಕನ್ನಡ", txt: "ಬಾಡಿಗೆದಾರನು ಮನೆಯನ್ನು ಖಾಲಿ ಮಾಡುವ ಮುನ್ನ ಮೂರು (3) ತಿಂಗಳ ಲಿಖಿತ ನೋಟೀಸ್ ನೀಡಬೇಕು." },
    { lang: "मराठी", txt: "भाडेकरूने घर रिकामे करण्यापूर्वी तीन (3) महिन्यांची लेखी नोटीस द्यावी." },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <Stagger className="space-y-3">
          {samples.map((s) => (
            <StaggerItem key={s.lang}>
              <Card hover className="p-4">
                <div className="flex items-start gap-4">
                  <span className="w-16 shrink-0 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-center text-[11px] font-medium text-white/60">
                    {s.lang}
                  </span>
                  <p className="font-doc text-[13.2px] leading-relaxed text-white/65">{s.txt}</p>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-white/6 pt-3">
                  <Badge tone="rose" dot>
                    Notice asymmetry
                  </Badge>
                  <span className="text-[11.5px] text-white/40">
                    → same finding, same negotiation message, any language
                  </span>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.1}>
          <SectionHead
            eyebrow="Multilingual + photo-first"
            title={
              <>
                Hindi, Kannada, Marathi —
                <br />
                and agreements that only exist as
                <span className="text-teal-300"> a WhatsApp photo</span>
              </>
            }
            sub="Most Indian rental agreements are never typed in English. Some are bilingual, some are handwritten, and most reach you as a camera photo of a stapled bundle. Amazon Textract handles the OCR across scripts; the analysis layer works on the extracted text regardless of language, and mixed-language documents are detected per line."
          />
          <ul className="mt-8 space-y-3">
            {[
              "Camera upload — snap pages on your phone, multi-page, any angle",
              "Mixed-script detection — Kannada headers, English clauses, Hindi numbers",
              "Handwriting tolerance for locally-drafted agreements",
              "Findings and negotiation messages returned in your chosen language",
            ].map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-[13.5px] text-white/60">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-teal-300" />
                {f}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

/* ─────────────────────────── NEGOTIATION ─────────────────────────── */

function Negotiation() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <Reveal>
        <SectionHead
          eyebrow="Negotiation assistant"
          title="Don't just know the problem — send the fix"
          sub="For every flag we generate a polite, specific message and a replacement clause you can paste straight into the agreement. Three tones, one tap to copy."
          align="center"
        />
      </Reveal>

      <Reveal delay={0.08}>
        <Card className="mx-auto mt-12 max-w-3xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 bg-white/[0.03] px-5 py-3">
            <div className="flex items-center gap-2">
              <MessageSquareQuote size={15} className="text-teal-300" />
              <span className="text-[13px] font-medium text-white/80">Clause 6 — Notice period</span>
            </div>
            <div className="flex gap-1.5">
              {["Friendly", "Firm", "Formal"].map((t, i) => (
                <span
                  key={t}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] ${
                    i === 0
                      ? "border-teal-300/45 bg-teal-300/12 text-teal-100"
                      : "border-white/10 text-white/40"
                  }`}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-5 p-6">
            <div>
              <div className="label">Message to landlord</div>
              <p className="mt-2.5 rounded-xl border border-white/8 bg-black/25 p-4 text-[13.5px] leading-relaxed text-white/70">
                "Clause 6 gives you one month's notice but asks me for three. I'd
                like to make this symmetric — one month's written notice from
                either side. That's the standard under the Model Tenancy Act and
                it protects us both: you get a month to find a new occupant, I get
                a month to relocate if circumstances change."
              </p>
            </div>
            <div>
              <div className="label">Counter-clause wording</div>
              <p className="mt-2.5 rounded-xl border border-teal-300/15 bg-teal-300/[0.04] p-4 font-doc text-[13px] leading-relaxed text-white/70">
                "Either party may terminate this agreement by giving one (1)
                month's written notice to the other. The Landlord shall not
                terminate on grounds of personal requirement during the subsisting
                term without giving the Tenant not less than two (2) months'
                notice and refunding the full security deposit within fifteen (15)
                days."
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 border-t border-white/6 pt-4">
              <div className="flex-1">
                <div className="flex items-center justify-between text-[11px] text-white/40">
                  <span>Likelihood landlord accepts</span>
                  <span className="tnum font-medium text-teal-300">81%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: "81%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-teal-400 to-teal-200"
                  />
                </div>
              </div>
              <Button size="sm" variant="outline">
                Copy message
              </Button>
            </div>
          </div>
        </Card>
      </Reveal>
    </section>
  );
}

/* ───────────────────────────── PRIVACY ───────────────────────────── */

function Privacy() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-teal-300/20 bg-gradient-to-br from-teal-300/[0.07] via-white/[0.02] to-transparent p-8 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <Badge tone="teal" dot>
                Privacy by design
              </Badge>
              <h2 className="mt-5 text-[30px] font-semibold leading-tight tracking-tight text-white sm:text-[36px]">
                Your Aadhaar never reaches the model
              </h2>
              <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-white/55">
                Agreements are full of personal data — names, Aadhaar, PAN, phone
                numbers, home addresses. Amazon Comprehend finds and replaces
                every one of them with a token like{" "}
                <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-[12px] text-teal-200">
                  [AADHAAR_REDACTED]
                </code>{" "}
                <em className="not-italic text-white/80">before</em> the text goes
                to the LLM. The report still highlights the right clause, because
                the analysis only ever needed the terms — not your identity.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href="/privacy" variant="outline">
                  <ShieldCheck size={15} /> How it works
                </Button>
              </div>
            </div>

            <Card className="overflow-hidden !rounded-2xl bg-black/40">
              <div className="border-b border-white/8 px-4 py-2.5">
                <span className="font-mono text-[10.5px] text-white/35">redaction.log</span>
              </div>
              <div className="space-y-2 p-4 font-mono text-[11.5px]">
                {[
                  ["AADHAAR", "4321 8765 9012", "[AADHAAR_REDACTED]", "critical"],
                  ["PHONE", "9845012345", "[PHONE_REDACTED]", "critical"],
                  ["EMAIL", "ananya.sharma@example.com", "[EMAIL_REDACTED]", "high"],
                  ["NAME", "Ms. Ananya Sharma", "[NAME_3]", "high"],
                  ["NAME", "Sri Raghavendra N. K.", "[NAME_1]", "high"],
                  ["ADDRESS", "#412, 3rd Cross, Koramangala", "[ADDRESS_1]", "medium"],
                ].map(([kind, before, after, sev], i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.08 * i, duration: 0.4 }}
                    className="flex items-center gap-3 rounded-lg border border-white/6 bg-white/[0.02] px-3 py-2"
                  >
                    <span className="w-16 shrink-0 text-white/35">{kind}</span>
                    <span className="flex-1 truncate text-rose-300/50 line-through">{before}</span>
                    <ArrowRight size={11} className="shrink-0 text-white/25" />
                    <span className="w-36 shrink-0 truncate text-teal-300">{after}</span>
                  </motion.div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-white/8 bg-white/[0.02] px-4 py-2.5 text-[11px]">
                <span className="text-white/40">7 fields redacted · 0 sent to LLM</span>
                <span className="text-teal-300">AES-256 · delete in 7d</span>
              </div>
            </Card>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ────────────────────────────── COMPARE ────────────────────────────── */

function Compare() {
  const rows: [string, string, string, "a" | "b" | "tie"][] = [
    ["Security deposit", "₹87,000 (6 mo)", "₹50,400 (3 mo)", "b"],
    ["Deposit refund", "Not stated", "30 days of possession", "b"],
    ["Notice period", "3 mo / 1 mo", "1 month both sides", "b"],
    ["Lock-in", "11 months", "6 months", "b"],
    ["Escalation", "15% + uncapped", "5% once", "b"],
    ["Electricity", "₹12 / unit", "Actual BESCOM tariff", "b"],
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <Reveal>
        <SectionHead
          eyebrow="Side-by-side"
          title="Two PGs. One is quietly ₹1 lakh more expensive."
          sub="Compare two offers, or hold a landlord's draft against our fair-agreement baseline, and see term by term which one actually protects you."
          align="center"
        />
      </Reveal>

      <Reveal delay={0.08}>
        <Card className="mx-auto mt-12 max-w-4xl overflow-hidden">
          <div className="grid grid-cols-[1.2fr_1fr_1fr] border-b border-white/8 bg-white/[0.03] text-[12px]">
            <div className="px-5 py-3.5 text-white/40">Term</div>
            <div className="border-l border-white/8 px-4 py-3.5">
              <div className="font-semibold text-white/85">Koramangala PG</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-rose-300">
                <span className="tnum font-semibold">41</span> safety score
              </div>
            </div>
            <div className="border-l border-white/8 bg-teal-300/[0.05] px-4 py-3.5">
              <div className="font-semibold text-white/85">Indiranagar PG</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-emerald-300">
                <span className="tnum font-semibold">72</span> safety score
              </div>
            </div>
          </div>
          {rows.map(([term, a, b, winner], i) => (
            <motion.div
              key={term}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="grid grid-cols-[1.2fr_1fr_1fr] border-b border-white/6 text-[13px] last:border-0"
            >
              <div className="px-5 py-3.5 text-white/55">{term}</div>
              <div
                className={`border-l border-white/8 px-4 py-3.5 ${
                  winner === "a" ? "bg-teal-300/[0.06] text-white/85" : "text-white/45"
                }`}
              >
                {a}
              </div>
              <div
                className={`border-l border-white/8 px-4 py-3.5 ${
                  winner === "b" ? "bg-teal-300/[0.06] text-white/85" : "text-white/45"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {winner === "b" && <CheckCircle2 size={12.5} className="text-teal-300" />}
                  {b}
                </span>
              </div>
            </motion.div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white/[0.02] px-5 py-4">
            <p className="max-w-xl text-[12.8px] leading-relaxed text-white/50">
              Indiranagar costs ₹2,300/mo more, but Koramangala exposes you to
              ₹1.88 lakh of early-exit liability and a discretionary ₹87,000
              deposit.
            </p>
            <Button href="/compare" size="sm" variant="outline">
              <GitCompareArrows size={14} /> Open comparator
            </Button>
          </div>
        </Card>
      </Reveal>
    </section>
  );
}

/* ─────────────────────────────── CTA ─────────────────────────────── */

function CTA() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-b from-white/[0.07] to-transparent px-6 py-14 text-center sm:px-14">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              background:
                "radial-gradient(60% 60% at 50% 0%, rgba(94,234,212,0.18), transparent 70%)",
            }}
          />
          <h2 className="relative mx-auto max-w-2xl text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[42px]">
            Two minutes now.
            <br />
            <span className="text-gradient animate-text-gradient">₹1.88 lakh later.</span>
          </h2>
          <p className="relative mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-white/55">
            Upload the agreement the landlord sent you. Get a score, the clauses
            that matter, the clauses that are missing, and the exact message to
            send back.
          </p>
          <div className="relative mt-9 flex flex-wrap items-center justify-center gap-3">
            <Button href="/scan" size="lg">
              <ScanLine size={17} strokeWidth={2.2} />
              Scan my agreement
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Button>
            <Button href="/benchmarks" size="lg" variant="ghost">
              <Landmark size={16} /> Is the rent even fair?
            </Button>
          </div>
          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] text-white/35">
            <span className="inline-flex items-center gap-1.5">
              <FileDown size={12} /> Shareable PDF report
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={12} /> Explain-like-I'm-new mode
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock size={12} /> Auto-delete after 7 days
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
