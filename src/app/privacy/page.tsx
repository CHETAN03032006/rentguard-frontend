"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ShieldCheck,
  EyeOff,
  Lock,
  Trash2,
  Cpu,
  Server,
  FileCode2,
  Database,
  Scale,
  Fingerprint,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <Link href="/" className="inline-flex items-center gap-1.5 text-[12.5px] text-white/40 transition-colors hover:text-white/80">
        <ArrowRight size={14} className="rotate-180" /> Home
      </Link>

      <Reveal>
        <div className="mt-4">
          <Badge tone="teal" dot>
            Privacy by design
          </Badge>
          <h1 className="mt-4 text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-[42px]">
            Your Aadhaar never reaches
            <br />
            <span className="text-gradient">the model.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-white/55">
            A rental agreement is one of the most personal documents a young renter
            ever uploads: full names, both parties' addresses, Aadhaar numbers, PAN,
            phone numbers and bank details. We treat that as the primary threat model,
            not an afterthought.
          </p>
        </div>
      </Reveal>

      {/* pipeline diagram */}
      <Reveal delay={0.06}>
        <Card className="mt-10 overflow-hidden p-6 sm:p-8">
          <div className="label mb-6">The pipeline</div>
          <div className="grid gap-3 lg:grid-cols-5">
            {[
              { icon: FileCode2, t: "1 · Upload", d: "Photo, scan or PDF over TLS. Stored encrypted, keyed to a short-lived job id.", tone: "border-white/10" },
              { icon: Cpu, t: "2 · OCR", d: "Amazon Textract extracts text across Devanagari, Kannada and Latin scripts. Images purged immediately after.", tone: "border-white/10" },
              { icon: EyeOff, t: "3 · Redact", d: "Amazon Comprehend PII finds names, Aadhaar, PAN, phones, emails, addresses, accounts — replaced with tokens.", tone: "border-teal-300/40 bg-teal-300/[0.05]" },
              { icon: Database, t: "4 · Analyse", d: "Only the tokenised text reaches the LLM and the RAG layer. Clause terms are all the analysis needs.", tone: "border-white/10" },
              { icon: Trash2, t: "5 · Delete", d: "Report auto-purges after 7 days, or instantly on request. Nothing is used to train anything.", tone: "border-white/10" },
            ].map((s, i) => (
              <motion.div
                key={s.t}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.45 }}
                className={`relative rounded-xl border p-4 ${s.tone}`}
              >
                <s.icon size={16} className={i === 2 ? "text-teal-300" : "text-white/50"} />
                <div className="mt-3 text-[13px] font-semibold text-white/90">{s.t}</div>
                <p className="mt-1.5 text-[11.8px] leading-relaxed text-white/45">{s.d}</p>
                {i < 4 && (
                  <span className="absolute -right-2 top-1/2 hidden h-px w-4 bg-white/15 lg:block" />
                )}
              </motion.div>
            ))}
          </div>

          {/* redaction demo */}
          <div id="redaction" className="mt-8 overflow-hidden rounded-xl border border-white/8">
            <div className="grid grid-cols-3 bg-white/[0.04] px-4 py-2.5 text-[10.5px] uppercase tracking-[0.14em] text-white/35">
              <span>Field type</span>
              <span>In your document</span>
              <span>Sent to the LLM</span>
            </div>
            {[
              ["Aadhaar number", "4321 8765 9012", "[AADHAAR_REDACTED]"],
              ["PAN", "ABCDE1234F", "[PAN_REDACTED]"],
              ["Tenant name", "Ms. Ananya Sharma", "[NAME_3]"],
              ["Landlord name", "Sri Raghavendra N. Kulkarni", "[NAME_1]"],
              ["Phone", "9845012345", "[PHONE_REDACTED]"],
              ["Email", "ananya.sharma@example.com", "[EMAIL_REDACTED]"],
              ["Home address", "#412, 3rd Cross, Koramangala", "[ADDRESS_1]"],
              ["Bank account", "XXXX XXXX 4471", "[ACCOUNT_REDACTED]"],
            ].map(([k, before, after], i) => (
              <motion.div
                key={k}
                initial={{ opacity: 0, x: -8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.045 }}
                className="grid grid-cols-3 items-center gap-2 border-t border-white/6 bg-black/20 px-4 py-2.5 font-mono text-[11.5px]"
              >
                <span className="text-white/45">{k}</span>
                <span className="truncate text-rose-300/45 line-through">{before}</span>
                <span className="truncate text-teal-300">{after}</span>
              </motion.div>
            ))}
          </div>
          <p className="mt-3 flex items-start gap-2 text-[11.8px] leading-relaxed text-white/35">
            <Fingerprint size={12} className="mt-0.5 shrink-0 text-teal-300/70" />
            Originals are never rendered in the browser, never written to logs and never
            included in the exported PDF. Token indices are stable, so the report can
            still point at the exact clause without ever exposing the value.
          </p>
        </Card>
      </Reveal>

      {/* guarantees */}
      <Stagger className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { icon: EyeOff, t: "Redaction before inference", d: "PII is removed as a pipeline step that runs before the model call, not after. If redaction fails, analysis is aborted rather than run on raw text." },
          { icon: Lock, t: "Encrypted at rest", d: "AES-256 for stored reports and TLS 1.2+ in transit. Source images are never persisted beyond the OCR step." },
          { icon: Trash2, t: "Auto-delete after 7 days", d: "A scheduled purge removes the report, the extracted text and every derived artefact. You can also delete any report instantly from the dashboard." },
          { icon: Database, t: "No training on your data", d: "Documents are processed for your report only. Nothing is added to a training set, embedding index or shared cache." },
          { icon: Server, t: "Minimal retention surface", d: "We store the redacted text and the report — not your uploads, not your identity, not your location beyond the state you selected." },
          { icon: ShieldCheck, t: "Shareable by default", d: "The exported PDF contains only redacted content, so you can send it to a parent, a friend or a housing cell without exposing personal data." },
        ].map((g) => (
          <StaggerItem key={g.t}>
            <Card hover className="h-full p-5">
              <g.icon size={16} className="text-teal-300" />
              <h3 className="mt-3 text-[14px] font-semibold text-white">{g.t}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/45">{g.d}</p>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>

      {/* storage & retention */}
      <Reveal delay={0.05}>
        <Card id="storage" className="mt-6 p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <Server size={15} className="text-teal-300" />
            <h2 className="text-[17px] font-semibold text-white">Storage &amp; retention</h2>
          </div>
          <div className="mt-5 overflow-hidden rounded-xl border border-white/8">
            <table className="w-full text-left text-[12.8px]">
              <thead className="bg-white/[0.04] text-[10.5px] uppercase tracking-[0.14em] text-white/35">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Artefact</th>
                  <th className="px-4 py-2.5 font-medium">Stored</th>
                  <th className="px-4 py-2.5 font-medium">Lifetime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {[
                  ["Uploaded image / PDF", "Encrypted temp bucket", "Minutes — deleted after OCR"],
                  ["Raw OCR text (with PII)", "In-memory only", "Never persisted"],
                  ["Redacted text", "Encrypted DB row", `${process.env.NEXT_PUBLIC_AUTO_DELETE_DAYS ?? 7} days`],
                  ["Analysis report", "Encrypted DB row", `${process.env.NEXT_PUBLIC_AUTO_DELETE_DAYS ?? 7} days`],
                  ["Exported PDF", "Client-side only", "Never uploaded"],
                  ["Audit / error logs", "Structured logs", "30 days, PII-scrubbed"],
                ].map(([a, b, c]) => (
                  <tr key={a} className="bg-black/15">
                    <td className="px-4 py-3 text-white/70">{a}</td>
                    <td className="px-4 py-3 text-white/45">{b}</td>
                    <td className="px-4 py-3 text-white/45">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </Reveal>

      {/* laws */}
      <Reveal delay={0.05}>
        <Card id="laws" className="mt-6 p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <Scale size={15} className="text-teal-300" />
            <h2 className="text-[17px] font-semibold text-white">
              Legal grounding &amp; your data rights
            </h2>
          </div>
          <p className="mt-3 max-w-3xl text-[13.5px] leading-relaxed text-white/55">
            Findings are retrieved from statute, not invented. The RAG layer indexes the
            acts below and every citation in a report carries the act, the section, the
            quoted provision and a retrieval relevance score.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              { act: "Model Tenancy Act, 2021", secs: "s.11(2) deposit cap · s.12(3) notice · s.14(2) entry · s.37 Rent Authority", url: "https://www.mohua.gov.in" },
              { act: "Karnataka Rent Act, 1999", secs: "s.10 deposit · s.21 eviction grounds · s.22 landlord's repair duty", url: "https://karnataka.gov.in" },
              { act: "Maharashtra Rent Control Act, 1999", secs: "s.7 unfair terms · s.15 inspection · s.24 eviction procedure", url: "https://maharashtra.gov.in" },
              { act: "Indian Contract Act, 1872", secs: "s.23 void agreements · s.74 penalties vs. reasonable compensation", url: "https://www.indiacode.nic.in" },
              { act: "DPDP Act, 2023", secs: "s.5 purpose limitation · s.8 erasure · s.14 rights of the Data Principal", url: "https://meity.gov.in" },
              { act: "Consumer Protection Act, 2019", secs: "s.2(28) unfair trade practice · s.2(47) deficiency in service", url: "https://consumeraffairs.nic.in" },
            ].map((l) => (
              <div key={l.act} className="rounded-xl border border-white/8 bg-black/20 p-4">
                <div className="text-[13px] font-semibold text-white/90">{l.act}</div>
                <div className="mt-1.5 font-mono text-[11px] leading-relaxed text-teal-200/60">{l.secs}</div>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1 text-[11.5px] text-teal-300/75 transition-colors hover:text-teal-200"
                >
                  Source <ArrowRight size={10.5} />
                </a>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-teal-300/18 bg-teal-300/[0.05] p-5">
            <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-teal-100">
              <CheckCircle2 size={14} /> Your rights under the DPDP Act, 2023
            </h3>
            <ul className="mt-3 grid gap-2 text-[12.8px] leading-relaxed text-white/55 sm:grid-cols-2">
              {[
                "Right to know what personal data we processed about you",
                "Right to correction and completion of inaccurate data",
                "Right to erasure — we honour deletion requests immediately",
                "Right to withdraw consent, which ends further processing",
                "Right to nominate a contact for your data",
                "Right to grieve to the Data Protection Board of India",
              ].map((r) => (
                <li key={r} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-teal-300" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </Reveal>

      <Reveal delay={0.05}>
        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.025] p-6 text-center">
          <h3 className="text-[17px] font-semibold text-white">
            Ready to check your agreement?
          </h3>
          <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-white/45">
            Upload it and we'll redact the personal details before anything else
            happens.
          </p>
          <div className="mt-5 flex justify-center gap-2.5">
            <Button href="/scan">
              <ShieldCheck size={15} /> Scan my agreement
            </Button>
            <Button href="/report/demo-koramangala" variant="outline">
              See a sample report
            </Button>
          </div>
        </div>
      </Reveal>

      <p className="mt-8 text-center text-[11.8px] leading-relaxed text-white/30">
        RentGuard is an educational tool. It does not provide legal advice and does not
        create an advocate–client relationship. For a dispute worth pursuing, consult a
        lawyer or approach your state Rent Authority.
      </p>
    </div>
  );
}
