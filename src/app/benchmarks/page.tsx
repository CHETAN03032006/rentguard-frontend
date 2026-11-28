"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Landmark,
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  Wallet,
  Wrench,
  Info,
  ArrowRight,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { getBenchmarks } from "@/lib/api";
import { formatINR, cn } from "@/lib/utils";
import type { Benchmark, BenchmarkQuery } from "@/lib/types";

const TYPES: BenchmarkQuery["property_type"][] = [
  "PG Single",
  "PG Double",
  "PG Triple",
  "1BHK",
  "2BHK",
  "3BHK",
  "Studio",
];

const CITIES = [
  "Bengaluru",
  "Mumbai",
  "Pune",
  "Hyderabad",
  "Chennai",
  "Delhi NCR",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Kochi",
];

export default function BenchmarksPage() {
  const [q, setQ] = useState<BenchmarkQuery>({
    city: "Bengaluru",
    locality: "Koramangala",
    property_type: "PG Single",
    furnished: "semi",
  });
  const [offeredRent, setOfferedRent] = useState<string>("14500");
  const [offeredDeposit, setOfferedDeposit] = useState<string>("87000");
  const [rows, setRows] = useState<Benchmark[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const t = setTimeout(() => {
      getBenchmarks(q)
        .then((r) => alive && setRows(r))
        .finally(() => alive && setLoading(false));
    }, 250);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q]);

  const median = rows[0];
  const rent = Number(offeredRent) || 0;
  const deposit = Number(offeredDeposit) || 0;

  const verdict = useMemo(() => {
    if (!median || !rent) return null;
    const delta = ((rent - median.monthly_rent_inr) / median.monthly_rent_inr) * 100;
    const depDelta = median.deposit_inr
      ? ((deposit - median.deposit_inr) / median.deposit_inr) * 100
      : 0;
    const label = (d: number, t: number): "above" | "below" | "fair" =>
      d > t ? "above" : d < -t ? "below" : "fair";
    return {
      rentLabel: label(delta, 8),
      rentDelta: Math.round(delta),
      depLabel: label(depDelta, 15),
      depDelta: Math.round(depDelta),
      annualGap: Math.round((rent - median.monthly_rent_inr) * 12),
      depGap: Math.round(deposit - median.deposit_inr),
    };
  }, [median, rent, deposit]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
        <Link href="/" className="inline-flex items-center gap-1.5 text-[12.5px] text-white/40 transition-colors hover:text-white/80">
          <ArrowRight size={14} className="rotate-180" /> Home
        </Link>
        <div className="mt-4 flex items-center gap-3.5">
          <span className="grid h-11 w-11 place-items-center rounded-xl border border-teal-300/25 bg-teal-300/[0.08]">
            <Landmark size={20} className="text-teal-300" strokeWidth={1.9} />
          </span>
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-white sm:text-[34px]">
              Fair rent &amp; deposit
            </h1>
            <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-white/45">
              Is the number they quoted actually the local number? Check any
              locality, property type and furnishing level.
            </p>
          </div>
        </div>
      </motion.div>

      {/* query bar */}
      <Card className="mt-8 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="City">
            <select
              value={q.city}
              onChange={(e) => setQ({ ...q, city: e.target.value })}
              className={selectCls}
            >
              {CITIES.map((c) => (
                <option key={c} value={c} className="bg-ink-900">{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Locality">
            <div className="relative">
              <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                value={q.locality}
                onChange={(e) => setQ({ ...q, locality: e.target.value })}
                placeholder="Koramangala"
                className={cn(selectCls, "pl-8")}
              />
            </div>
          </Field>
          <Field label="Property type">
            <select
              value={q.property_type}
              onChange={(e) => setQ({ ...q, property_type: e.target.value as BenchmarkQuery["property_type"] })}
              className={selectCls}
            >
              {TYPES.map((t) => (
                <option key={t} value={t} className="bg-ink-900">{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Furnishing">
            <select
              value={q.furnished ?? "semi"}
              onChange={(e) => setQ({ ...q, furnished: e.target.value as BenchmarkQuery["furnished"] })}
              className={selectCls}
            >
              <option value="unfurnished" className="bg-ink-900">Unfurnished</option>
              <option value="semi" className="bg-ink-900">Semi-furnished</option>
              <option value="full" className="bg-ink-900">Fully furnished</option>
            </select>
          </Field>
        </div>

        {/* your offer */}
        <div className="mt-5 grid gap-4 border-t border-white/8 pt-5 sm:grid-cols-2">
          <Field label="Rent they quoted (₹/month)">
            <input
              value={offeredRent}
              onChange={(e) => setOfferedRent(e.target.value.replace(/[^\d]/g, ""))}
              inputMode="numeric"
              className={selectCls}
            />
          </Field>
          <Field label="Deposit they asked (₹)">
            <input
              value={offeredDeposit}
              onChange={(e) => setOfferedDeposit(e.target.value.replace(/[^\d]/g, ""))}
              inputMode="numeric"
              className={selectCls}
            />
          </Field>
        </div>
      </Card>

      {/* verdict */}
      {verdict && median && (
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
          <Card className="overflow-hidden">
            <div className="grid gap-px bg-white/6 sm:grid-cols-2">
              <VerdictCell
                icon={verdict.rentLabel === "above" ? TrendingUp : verdict.rentLabel === "below" ? TrendingDown : Minus}
                label="Rent vs. local median"
                value={`${verdict.rentDelta > 0 ? "+" : ""}${verdict.rentDelta}%`}
                tone={verdict.rentLabel}
                detail={`You quoted ${formatINR(rent)} · median ${formatINR(median.monthly_rent_inr)}`}
                extra={
                  verdict.rentLabel === "above"
                    ? `That's ${formatINR(verdict.annualGap)} more per year.`
                    : verdict.rentLabel === "below"
                    ? `${formatINR(Math.abs(verdict.annualGap))} less per year — check for hidden charges.`
                    : "Right in line with the locality."
                }
              />
              <VerdictCell
                icon={Wallet}
                label="Deposit vs. local norm"
                value={`${verdict.depDelta > 0 ? "+" : ""}${verdict.depDelta}%`}
                tone={verdict.depLabel}
                detail={`Asked ${formatINR(deposit)} · typical ${formatINR(median.deposit_inr)} (${median.deposit_months} mo)`}
                extra={
                  verdict.depLabel === "above"
                    ? `${formatINR(verdict.depGap)} above norm — and the Model Tenancy Act caps residential deposits at 2 months.`
                    : verdict.depLabel === "below"
                    ? "Below the local norm — unusually tenant-friendly."
                    : "In line with local practice."
                }
              />
            </div>
          </Card>
        </motion.div>
      )}

      {/* benchmark rows */}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {loading
          ? [0, 1, 2].map((i) => (
              <div key={i} className="h-[210px] animate-pulse rounded-2xl border border-white/8 bg-white/[0.03]" style={{ animationDelay: `${i * 110}ms` }} />
            ))
          : rows.map((b, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07, duration: 0.45 }}
              >
                <Card hover className={cn("h-full p-5", i === 0 && "border-teal-300/25 bg-teal-300/[0.035]")}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="label">{b.property_type}</div>
                      <div className="mt-1.5 text-[14px] font-semibold text-white">{b.locality}</div>
                    </div>
                    {i === 0 && <Badge tone="teal" dot>Median</Badge>}
                  </div>

                  <div className="tnum mt-5 text-[32px] font-semibold leading-none text-white">
                    {formatINR(b.monthly_rent_inr)}
                    <span className="text-[13px] font-normal text-white/35"> /mo</span>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    <Row icon={<Wallet size={12.5} />} label="Deposit" value={`${formatINR(b.deposit_inr)} · ${b.deposit_months} mo`} />
                    <Row icon={<Wrench size={12.5} />} label="Maintenance" value={`${formatINR(b.maintenance_inr)} /mo`} />
                    <Row
                      icon={<Landmark size={12.5} />}
                      label="All-in monthly"
                      value={formatINR(b.monthly_rent_inr + b.maintenance_inr)}
                      strong
                    />
                  </div>

                  {/* bar vs median */}
                  {i !== 0 && median && (
                    <div className="mt-5">
                      <div className="flex justify-between text-[10.5px] text-white/35">
                        <span>vs. median</span>
                        <span className="tnum">
                          {Math.round(((b.monthly_rent_inr - median.monthly_rent_inr) / median.monthly_rent_inr) * 100) > 0 ? "+" : ""}
                          {Math.round(((b.monthly_rent_inr - median.monthly_rent_inr) / median.monthly_rent_inr) * 100)}%
                        </span>
                      </div>
                      <div className="relative mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/8">
                        <span className="absolute left-1/2 top-0 h-full w-px bg-white/30" />
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${Math.min(50, Math.abs(((b.monthly_rent_inr - median.monthly_rent_inr) / median.monthly_rent_inr) * 100) * 1.6)}%`,
                          }}
                          transition={{ duration: 0.9, delay: 0.2 + i * 0.08 }}
                          className={cn(
                            "absolute top-0 h-full rounded-full",
                            b.monthly_rent_inr > median.monthly_rent_inr
                              ? "left-1/2 bg-rose-400"
                              : "right-1/2 bg-emerald-400"
                          )}
                        />
                      </div>
                    </div>
                  )}
                </Card>
              </motion.div>
            ))}
      </div>

      {/* method */}
      <Card className="mt-5 p-5">
        <div className="flex items-start gap-2.5">
          <Info size={14} className="mt-0.5 shrink-0 text-white/35" />
          <p className="text-[12.5px] leading-relaxed text-white/45">
            Benchmarks combine aggregated public listing data with anonymised user
            submissions, refreshed monthly and reported as median rather than mean so
            a few luxury listings don't skew your neighbourhood. Sample sizes are shown
            per row. Figures are indicative — always verify against current listings in
            the exact lane or society you're considering.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Button href="/scan" size="sm">
            <Landmark size={14} /> Scan an agreement
          </Button>
          <Button href="/compare" size="sm" variant="outline">
            Compare two offers
          </Button>
        </div>
      </Card>
    </div>
  );
}

const selectCls =
  "h-11 w-full rounded-xl border border-white/12 bg-ink-900 px-3 text-[13px] text-white/85 outline-none transition-colors placeholder:text-white/25 focus:border-teal-300/50";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">
        {label}
      </span>
      {children}
    </label>
  );
}

function Row({
  icon,
  label,
  value,
  strong,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/6 pb-2 last:border-0 last:pb-0">
      <span className="inline-flex items-center gap-1.5 text-[12px] text-white/45">
        {icon} {label}
      </span>
      <span className={cn("tnum text-[12.5px]", strong ? "font-semibold text-white" : "text-white/70")}>
        {value}
      </span>
    </div>
  );
}

function VerdictCell({
  icon: Icon,
  label,
  value,
  tone,
  detail,
  extra,
}: {
  icon: typeof TrendingUp;
  label: string;
  value: string;
  tone: "above" | "below" | "fair";
  detail: string;
  extra: string;
}) {
  const color = tone === "above" ? "text-rose-200" : tone === "below" ? "text-emerald-300" : "text-amber-200";
  return (
    <div className="bg-ink-900/85 p-6">
      <div className="flex items-center gap-2">
        <Icon size={14} className={color} />
        <span className="label">{label}</span>
        <span className={cn("ml-auto tnum text-[19px] font-semibold", color)}>{value}</span>
      </div>
      <div className="mt-2.5 text-[12.5px] text-white/50">{detail}</div>
      <div className="mt-2 text-[12.5px] leading-relaxed text-white/40">{extra}</div>
    </div>
  );
}
