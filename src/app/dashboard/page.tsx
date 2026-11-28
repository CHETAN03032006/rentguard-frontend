"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  ScanLine,
  Trash2,
  FileText,
  MapPin,
  Clock,
  ArrowRight,
  GitCompareArrows,
  Search,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { listReports, deleteReport, backendOnline, getHealth } from "@/lib/api";
import { bandForScore } from "@/lib/categories";
import { cn, formatDate } from "@/lib/utils";

type Row = {
  id: string;
  filename?: string;
  created_at: string;
  risk_score: number;
  state: string;
};

export default function DashboardPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState<boolean | null>(null);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      await getHealth();
      if (!alive) return;
      setOnline(backendOnline());
      const data = await listReports().catch(() => [] as Row[]);
      if (alive) {
        setRows(data);
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const filtered = rows.filter(
    (r) =>
      !q ||
      (r.filename ?? "").toLowerCase().includes(q.toLowerCase()) ||
      r.state.toLowerCase().includes(q.toLowerCase())
  );

  async function remove(id: string) {
    if (!confirm("Delete this report permanently?")) return;
    setRows((prev) => prev.filter((r) => r.id !== id));
    await deleteReport(id).catch(() => {});
  }

  const avg = rows.length
    ? Math.round(rows.reduce((a, r) => a + r.risk_score, 0) / rows.length)
    : 0;
  const risky = rows.filter((r) => r.risk_score < 55).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-teal-300/25 bg-teal-300/[0.08]">
              <LayoutDashboard size={20} className="text-teal-300" strokeWidth={1.9} />
            </span>
            <div>
              <h1 className="text-[28px] font-semibold tracking-tight text-white sm:text-[34px]">
                My reports
              </h1>
              <p className="mt-1 text-[13.5px] text-white/45">
                Everything you've scanned. Auto-deletes after{" "}
                {process.env.NEXT_PUBLIC_AUTO_DELETE_DAYS ?? 7} days.
              </p>
            </div>
          </div>
          <Button href="/scan">
            <ScanLine size={15} strokeWidth={2.1} /> New scan
          </Button>
        </div>

        {/* stats */}
        <div className="mt-8 grid gap-3 sm:grid-cols-4">
          {[
            { l: "Reports", v: String(rows.length), s: "scanned agreements", tone: "text-white" },
            { l: "Average safety", v: `${avg}`, s: "out of 100", tone: avg < 55 ? "text-rose-200" : "text-emerald-300" },
            { l: "Needs action", v: String(risky), s: "scored below 55", tone: risky ? "text-amber-200" : "text-white" },
            { l: "Backend", v: online === null ? "…" : online ? "Live" : "Demo", s: online ? "FastAPI connected" : "showing sample data", tone: online ? "text-teal-300" : "text-amber-200" },
          ].map((s, i) => (
            <motion.div
              key={s.l}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.06 }}
            >
              <Card className="p-5">
                <div className="label">{s.l}</div>
                <div className={cn("tnum mt-2 text-[28px] font-semibold leading-none", s.tone)}>
                  {s.v}
                </div>
                <div className="mt-1.5 text-[11.8px] text-white/40">{s.s}</div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* controls */}
        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by filename or state…"
              className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.03] pl-9 pr-3 text-[13px] text-white/85 outline-none transition-colors placeholder:text-white/25 focus:border-teal-300/45"
            />
          </div>
          <Button
            href={
              selected.length === 2
                ? `/compare?a=${selected[0]}&b=${selected[1]}`
                : "/compare"
            }
            variant={selected.length === 2 ? "primary" : "outline"}
            size="md"
          >
            <GitCompareArrows size={15} />
            {selected.length === 2 ? "Compare these two" : "Compare"}
          </Button>
        </div>
        {selected.length === 1 && (
          <p className="mt-2 text-[12px] text-amber-200/70">
            Select one more report to compare.
          </p>
        )}
      </motion.div>

      {/* list */}
      <div className="mt-5 space-y-2.5">
        {loading &&
          [0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-[92px] animate-pulse rounded-2xl border border-white/8 bg-white/[0.03]"
              style={{ animationDelay: `${i * 110}ms` }}
            />
          ))}

        {!loading &&
          filtered.map((r, i) => {
            const band = bandForScore(r.risk_score);
            const isSel = selected.includes(r.id);
            return (
              <motion.div
                key={r.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
              >
                <Card
                  hover
                  className={cn(
                    "group flex items-center gap-4 p-4 sm:p-5",
                    isSel && "border-teal-300/45 bg-teal-300/[0.05]"
                  )}
                >
                  {/* select */}
                  <button
                    onClick={() =>
                      setSelected((prev) =>
                        prev.includes(r.id)
                          ? prev.filter((x) => x !== r.id)
                          : prev.length >= 2
                          ? [prev[1], r.id]
                          : [...prev, r.id]
                      )
                    }
                    aria-label="Select for comparison"
                    className={cn(
                      "grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-all",
                      isSel
                        ? "border-teal-300/60 bg-teal-300/20"
                        : "border-white/20 hover:border-teal-300/50"
                    )}
                  >
                    {isSel && <span className="h-2 w-2 rounded-[2px] bg-teal-300" />}
                  </button>

                  {/* score chip */}
                  <div
                    className="relative grid h-14 w-14 shrink-0 place-items-center rounded-xl border"
                    style={{ borderColor: `${band.color}44`, background: `${band.color}12` }}
                  >
                    <span className="tnum text-[19px] font-semibold" style={{ color: band.color }}>
                      {r.risk_score}
                    </span>
                    <span
                      className="absolute inset-0 rounded-xl border"
                      style={{
                        borderColor: `${band.color}55`,
                        animation:
                          r.risk_score < 55
                            ? "pulse-ring 3s cubic-bezier(0.24,0,0.38,1) infinite"
                            : undefined,
                      }}
                    />
                  </div>

                  {/* meta */}
                  <Link href={`/report/${r.id}`} className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <FileText size={13} className="shrink-0 text-white/35" />
                      <span className="truncate text-[14px] font-medium text-white/90 transition-colors group-hover:text-white">
                        {r.filename ?? r.id}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11.8px] text-white/40">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={11} /> {r.state}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={11} /> {formatDate(r.created_at)}
                      </span>
                      <span style={{ color: band.color }}>{band.label}</span>
                    </div>
                  </Link>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <Link
                      href={`/report/${r.id}`}
                      className="hidden h-9 items-center gap-1.5 rounded-lg border border-white/12 px-3 text-[12.5px] text-white/70 transition-all hover:border-teal-300/45 hover:text-white sm:inline-flex"
                    >
                      Open <ArrowRight size={13} />
                    </Link>
                    <button
                      onClick={() => remove(r.id)}
                      aria-label="Delete report"
                      className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-white/35 transition-all hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </Card>
              </motion.div>
            );
          })}

        {!loading && filtered.length === 0 && (
          <Card className="p-12 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.03]">
              <FileText size={22} className="text-white/30" />
            </div>
            <h3 className="mt-5 text-[17px] font-semibold text-white">
              {q ? "No reports match that search" : "No reports yet"}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-[13.5px] leading-relaxed text-white/45">
              {q
                ? "Try a different filename or state."
                : "Scan your first rental or PG agreement and we'll score it, highlight every risky clause, and draft the message to send back."}
            </p>
            <div className="mt-6 flex justify-center gap-2.5">
              <Button href="/scan">
                <ScanLine size={15} strokeWidth={2.1} /> Scan an agreement
              </Button>
              <Button href="/report/demo-koramangala" variant="outline">
                View sample report
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* retention notice */}
      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-white/8 bg-white/[0.02] p-5">
        <Badge tone="teal" dot>
          Retention
        </Badge>
        <p className="text-[12.8px] leading-relaxed text-white/45">
          Reports are stored encrypted and automatically purged after{" "}
          {process.env.NEXT_PUBLIC_AUTO_DELETE_DAYS ?? 7} days. Source images are deleted
          immediately after OCR completes — we keep only the redacted text and the
          generated report. You can delete any report instantly with the trash icon.
        </p>
      </div>
    </div>
  );
}
