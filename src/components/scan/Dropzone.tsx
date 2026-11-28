"use client";

import { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud,
  Camera,
  FileText,
  X,
  Image as ImageIcon,
  ShieldCheck,
  Languages,
  ScanLine,
} from "lucide-react";
import { cn, formatINR } from "@/lib/utils";
import { LANGUAGES, INDIAN_STATES } from "@/lib/categories";

const ACCEPT =
  "application/pdf,image/jpeg,image/png,image/heic,image/heif,image/webp";
const MAX_MB = 25;

export interface ScanForm {
  files: File[];
  state: string;
  language: string;
  documentKind: string;
  locality: string;
  monthlyRent: number | undefined;
  mode: "standard" | "eli5";
}

export default function Dropzone({
  onSubmit,
  busy = false,
}: {
  onSubmit: (form: ScanForm) => void;
  busy?: boolean;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const [state, setState] = useState("Karnataka");
  const [language, setLanguage] = useState("mixed");
  const [documentKind, setDocumentKind] = useState("pg_agreement");
  const [locality, setLocality] = useState("");
  const [monthlyRent, setMonthlyRent] = useState<string>("");
  const [mode, setMode] = useState<"standard" | "eli5">("standard");

  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    setError(null);
    const incoming = Array.from(list).filter((f) => {
      if (f.size > MAX_MB * 1024 * 1024) {
        setError(`${f.name} is over ${MAX_MB} MB. Please compress it or send fewer pages.`);
        return false;
      }
      return true;
    });
    setFiles((prev) => {
      const merged = [...prev];
      for (const f of incoming) {
        if (!merged.some((m) => m.name === f.name && m.size === f.size)) merged.push(f);
      }
      return merged;
    });
    // image previews
    for (const f of incoming) {
      if (f.type.startsWith("image/")) {
        const url = URL.createObjectURL(f);
        setPreviews((p) => ({ ...p, [f.name]: url }));
      }
    }
  }, []);

  const removeFile = (name: string) => {
    setFiles((prev) => prev.filter((f) => f.name !== name));
    setPreviews((p) => {
      const next = { ...p };
      if (next[name]) URL.revokeObjectURL(next[name]);
      delete next[name];
      return next;
    });
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  const canSubmit = files.length > 0 && !busy;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
      {/* ── Left: dropzone ─────────────────────────────── */}
      <div className="space-y-4">
        <motion.div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          animate={{
            scale: dragging ? 1.012 : 1,
            borderColor: dragging ? "rgba(94,234,212,0.6)" : "rgba(255,255,255,0.12)",
          }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          className={cn(
            "relative overflow-hidden rounded-2xl border-2 border-dashed bg-white/[0.02] p-8 text-center backdrop-blur-xl transition-colors sm:p-12",
            dragging && "bg-teal-300/[0.05]"
          )}
        >
          {/* animated corner brackets */}
          <Corners active={dragging} />

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />

          <motion.div
            animate={dragging ? { y: -6, scale: 1.06 } : { y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="relative mx-auto grid h-20 w-20 place-items-center"
          >
            <span className="absolute inset-0 rounded-2xl border border-teal-300/25 bg-teal-300/[0.07]" />
            <span
              className="absolute inset-0 rounded-2xl border border-teal-300/40"
              style={{ animation: "pulse-ring 3s cubic-bezier(0.24,0,0.38,1) infinite" }}
            />
            <UploadCloud size={30} className="relative text-teal-300" strokeWidth={1.6} />
          </motion.div>

          <h3 className="mt-6 text-[19px] font-semibold text-white">
            {dragging ? "Drop it here" : "Drop your agreement pages"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-white/45">
            Photos from your phone, scanned pages, or a PDF. Multi-page is fine —
            we stitch them in order. Nothing is stored longer than 7 days and your
            PII is stripped before any AI reads it.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-teal-300 to-teal-500 px-5 text-[14px] font-semibold text-ink-950 shadow-[0_10px_30px_-12px_rgba(94,234,212,0.8)] transition-all hover:brightness-110 active:scale-[0.98]"
            >
              <Camera size={17} strokeWidth={2.1} />
              Use camera
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 text-[14px] font-medium text-white/85 backdrop-blur transition-all hover:border-teal-300/45 hover:bg-teal-300/[0.07] active:scale-[0.98]"
            >
              <FileText size={16} />
              Choose files
            </button>
          </div>

          <p className="mt-5 text-[11.5px] text-white/30">
            PDF · JPG · PNG · HEIC · WebP · up to {MAX_MB} MB each
          </p>
        </motion.div>

        {/* error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-[13px] text-rose-200"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* file list */}
        <AnimatePresence initial={false}>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
                <div className="mb-3 flex items-center justify-between">
                  <span className="label">
                    {files.length} page{files.length > 1 ? "s" : ""} ready
                  </span>
                  <button
                    onClick={() => {
                      files.forEach((f) => removeFile(f.name));
                    }}
                    className="text-[12px] text-white/40 transition-colors hover:text-rose-300"
                  >
                    Clear all
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {files.map((f, i) => (
                    <motion.div
                      key={f.name + f.size}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ delay: i * 0.04 }}
                      className="group flex items-center gap-3 rounded-xl border border-white/8 bg-black/25 p-2.5"
                    >
                      <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg border border-white/8 bg-white/[0.04]">
                        {previews[f.name] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={previews[f.name]}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : f.type === "application/pdf" ? (
                          <FileText size={17} className="text-rose-300" />
                        ) : (
                          <ImageIcon size={17} className="text-teal-300" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12.8px] font-medium text-white/85">
                          {f.name}
                        </div>
                        <div className="mt-0.5 text-[11px] text-white/35">
                          Page {i + 1} · {(f.size / 1024).toFixed(0)} KB
                        </div>
                      </div>
                      <button
                        onClick={() => removeFile(f.name)}
                        aria-label={`Remove ${f.name}`}
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-white/30 opacity-0 transition-all hover:bg-rose-500/15 hover:text-rose-300 group-hover:opacity-100 focus:opacity-100"
                      >
                        <X size={14} />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Right: context form ────────────────────────── */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <h3 className="text-[14.5px] font-semibold text-white">A little context</h3>
          <p className="mt-1 text-[12.5px] leading-relaxed text-white/45">
            This picks the right rent act for grounding and lets us benchmark the
            numbers. Everything is optional.
          </p>

          <div className="mt-5 space-y-4">
            <Field label="Document type">
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { v: "rental_agreement", l: "Rental" },
                  { v: "pg_agreement", l: "PG" },
                  { v: "lease", l: "Lease" },
                  { v: "leave_and_license", l: "Leave & licence" },
                ].map((o) => (
                  <button
                    key={o.v}
                    type="button"
                    onClick={() => setDocumentKind(o.v)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-[12.5px] font-medium transition-all",
                      documentKind === o.v
                        ? "border-teal-300/45 bg-teal-300/12 text-teal-100"
                        : "border-white/10 bg-white/[0.02] text-white/50 hover:border-white/25 hover:text-white/80"
                    )}
                  >
                    {o.l}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="State" icon={<ShieldCheck size={12} className="text-teal-300" />}>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/12 bg-ink-900 px-3 text-[13px] text-white/85 outline-none transition-colors focus:border-teal-300/50"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s} className="bg-ink-900">
                    {s}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Language" icon={<Languages size={12} className="text-teal-300" />}>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/12 bg-ink-900 px-3 text-[13px] text-white/85 outline-none transition-colors focus:border-teal-300/50"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-ink-900">
                    {l.native} — {l.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Locality (for fair-rent benchmark)">
              <input
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g. Koramangala 5th Block, Bengaluru"
                className="h-10 w-full rounded-xl border border-white/12 bg-ink-900 px-3 text-[13px] text-white/85 outline-none transition-colors placeholder:text-white/25 focus:border-teal-300/50"
              />
            </Field>

            <Field label="Advertised monthly rent">
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-white/35">
                  ₹
                </span>
                <input
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(e.target.value.replace(/[^\d]/g, ""))}
                  inputMode="numeric"
                  placeholder="14,500"
                  className="h-10 w-full rounded-xl border border-white/12 bg-ink-900 pl-7 pr-3 text-[13px] text-white/85 outline-none transition-colors placeholder:text-white/25 focus:border-teal-300/50"
                />
              </div>
              {monthlyRent && (
                <p className="mt-1.5 text-[11.5px] text-white/35">
                  Annual cost at this rent: {formatINR(Number(monthlyRent) * 12, { compact: true })}
                </p>
              )}
            </Field>

            <Field label="Output mode">
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { v: "standard" as const, l: "Full report" },
                  { v: "eli5" as const, l: "Explain like I'm new" },
                ].map((o) => (
                  <button
                    key={o.v}
                    type="button"
                    onClick={() => setMode(o.v)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-[12.5px] font-medium transition-all",
                      mode === o.v
                        ? "border-teal-300/45 bg-teal-300/12 text-teal-100"
                        : "border-white/10 bg-white/[0.02] text-white/50 hover:border-white/25 hover:text-white/80"
                    )}
                  >
                    {o.l}
                  </button>
                ))}
              </div>
              {mode === "eli5" && (
                <p className="mt-2 text-[11.8px] leading-relaxed text-teal-200/60">
                  Simple numbered points, no legal jargon, plus a checklist of
                  questions to ask the landlord before you sign.
                </p>
              )}
            </Field>
          </div>
        </div>

        <motion.button
          type="button"
          disabled={!canSubmit}
          whileTap={canSubmit ? { scale: 0.98 } : undefined}
          onClick={() =>
            onSubmit({
              files,
              state,
              language,
              documentKind,
              locality,
              monthlyRent: monthlyRent ? Number(monthlyRent) : undefined,
              mode,
            })
          }
          className={cn(
            "group relative flex h-13 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl px-6 py-4 text-[15px] font-semibold transition-all",
            canSubmit
              ? "bg-gradient-to-b from-teal-300 to-teal-500 text-ink-950 shadow-[0_16px_44px_-14px_rgba(94,234,212,0.9)] hover:brightness-110"
              : "cursor-not-allowed border border-white/10 bg-white/[0.03] text-white/30"
          )}
        >
          {busy ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Analysing…
            </>
          ) : (
            <>
              <ScanLine size={18} strokeWidth={2.2} />
              Analyse {files.length > 0 ? `${files.length} page${files.length > 1 ? "s" : ""}` : "agreement"}
            </>
          )}
          {canSubmit && !busy && (
            <span
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  "linear-gradient(110deg, transparent 20%, rgba(255,255,255,0.35) 45%, transparent 70%)",
                backgroundSize: "220% 100%",
                animation: "shine-x 1.5s linear infinite",
              }}
            />
          )}
        </motion.button>

        <p className="px-1 text-center text-[11.5px] leading-relaxed text-white/30">
          By analysing you agree to processing of the document text only. Images
          are deleted after OCR. Reports auto-delete in{" "}
          {process.env.NEXT_PUBLIC_AUTO_DELETE_DAYS ?? 7} days.
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">
        {icon}
        {label}
      </span>
      {children}
    </label>
  );
}

function Corners({ active }: { active: boolean }) {
  const c = active ? "border-teal-300/70" : "border-white/15";
  return (
    <>
      <span className={cn("absolute left-3 top-3 h-6 w-6 rounded-tl-lg border-l-2 border-t-2 transition-colors", c)} />
      <span className={cn("absolute right-3 top-3 h-6 w-6 rounded-tr-lg border-r-2 border-t-2 transition-colors", c)} />
      <span className={cn("absolute bottom-3 left-3 h-6 w-6 rounded-bl-lg border-b-2 border-l-2 transition-colors", c)} />
      <span className={cn("absolute bottom-3 right-3 h-6 w-6 rounded-br-lg border-b-2 border-r-2 transition-colors", c)} />
    </>
  );
}
