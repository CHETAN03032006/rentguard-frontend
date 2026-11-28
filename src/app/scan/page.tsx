"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ScanLine, ShieldCheck, Lock, ArrowRight, Info } from "lucide-react";
import Dropzone, { type ScanForm } from "@/components/scan/Dropzone";
import AnalysisProgress from "@/components/scan/AnalysisProgress";
import { Badge } from "@/components/ui/Badge";
import { startAnalysis, getJob, backendOnline, getHealth } from "@/lib/api";
import type { AnalysisJob } from "@/lib/types";

export default function ScanPage() {
  const router = useRouter();
  const [job, setJob] = useState<AnalysisJob | null>(null);
  const [fileCount, setFileCount] = useState(0);
  const [online, setOnline] = useState<boolean | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    getHealth().then(() => setOnline(backendOnline()));
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  async function handleSubmit(form: ScanForm) {
    setFileCount(form.files.length);
    const started = await startAnalysis(form);
    setJob(started);

    // If the backend returned a complete report immediately, go straight there.
    if (started.report) {
      router.push(`/report/${started.report.id}`);
      return;
    }

    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const next = await getJob(started.job_id);
        setJob(next);
        if (next.status === "done") {
          if (pollRef.current) clearInterval(pollRef.current);
          if (next.report) {
            router.push(`/report/${next.report.id}`);
          } else {
            router.push(`/report/${next.job_id}`);
          }
        } else if (next.status === "error") {
          if (pollRef.current) clearInterval(pollRef.current);
        }
      } catch {
        if (pollRef.current) clearInterval(pollRef.current);
        router.push("/report/demo-koramangala");
      }
    }, 900);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {/* header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-9"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[12.5px] text-white/40 transition-colors hover:text-white/75"
        >
          ← Back
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl border border-teal-300/25 bg-teal-300/[0.08]">
            <ScanLine size={20} className="text-teal-300" strokeWidth={1.9} />
          </span>
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-white sm:text-[34px]">
              Scan an agreement
            </h1>
            <p className="mt-1 text-[13.5px] text-white/45">
              Photos, scans or PDF — English, हिन्दी, ಕನ್ನಡ, मराठी or mixed.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Badge tone="teal" dot>
            <Lock size={11} /> PII redacted before the LLM
          </Badge>
          <Badge tone="neutral">
            <ShieldCheck size={11} className="mr-1" /> Encrypted at rest
          </Badge>
          <Badge tone="neutral">Auto-deletes in {process.env.NEXT_PUBLIC_AUTO_DELETE_DAYS ?? 7} days</Badge>
          <Badge tone={online ? "teal" : "amber"} dot>
            {online === null ? "Checking backend…" : online ? "Connected to backend" : "Demo mode — backend offline"}
          </Badge>
        </div>
      </motion.div>

      {/* body */}
      {job && job.status !== "done" ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <AnalysisProgress job={job} fileCount={fileCount} />
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-white/8 bg-white/[0.02] p-4">
            <Info size={14} className="mt-0.5 shrink-0 text-white/35" />
            <p className="text-[12.5px] leading-relaxed text-white/45">
              Your document is processed in a private pipeline: OCR → PII redaction →
              clause analysis → legal grounding. The raw images are deleted once OCR
              completes; only the redacted text and the report are retained, and they
              auto-delete after {process.env.NEXT_PUBLIC_AUTO_DELETE_DAYS ?? 7} days.
            </p>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Dropzone onSubmit={handleSubmit} busy={!!job} />
        </motion.div>
      )}

      {/* how it works */}
      <div className="mt-14 grid gap-3 sm:grid-cols-4">
        {[
          { n: "01", t: "Upload", d: "Snap pages or drop a PDF. Multi-page, any angle, any script." },
          { n: "02", t: "Redact", d: "Aadhaar, PAN, names, phones and addresses become tokens first." },
          { n: "03", t: "Analyse", d: "Nine red-flag families plus a diff against the fair baseline." },
          { n: "04", t: "Act", d: "Score, highlights, legal citations and a message to send back." },
        ].map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.07, duration: 0.5 }}
            className="group relative rounded-2xl border border-white/8 bg-white/[0.02] p-5 transition-colors hover:border-teal-300/25"
          >
            <span className="tnum font-mono text-[11px] text-teal-300/60">{s.n}</span>
            <h3 className="mt-2 flex items-center gap-1.5 text-[14.5px] font-semibold text-white">
              {s.t}
              <ArrowRight
                size={13}
                className="text-white/20 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
              />
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/45">{s.d}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
