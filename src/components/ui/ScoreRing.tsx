"use client";

import { useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { clamp } from "@/lib/utils";
import { bandForScore } from "@/lib/categories";

/**
 * ScoreRing — the hero 0–100 risk gauge.
 * Animated arc + counting number, colour-banded, with a soft pulse when the
 * score lands in a danger band.
 */
export default function ScoreRing({
  score,
  size = 190,
  stroke = 13,
  label = "Safety score",
  showBand = true,
  delay = 0,
}: {
  score: number;
  size?: number;
  stroke?: number;
  label?: string;
  showBand?: boolean;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [shown, setShown] = useState(0);
  const s = clamp(Math.round(score));
  const band = bandForScore(s);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now() + delay;
    const dur = 1500;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / dur));
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(eased * s));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, s, delay]);

  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = clamp(shown) / 100;
  const dash = c * 0.75; // 270° arc
  const dangerous = band.key === "dangerous" || band.key === "risky";

  return (
    <div ref={ref} className="relative grid place-items-center" style={{ width: size, height: size }}>
      {/* pulse halo for risky scores */}
      {dangerous && inView && (
        <span
          className="absolute inset-2 rounded-full"
          style={{
            boxShadow: `0 0 60px -8px ${band.color}`,
            animation: "pulse-ring 2.6s cubic-bezier(0.24,0,0.38,1) infinite",
          }}
        />
      )}

      <svg width={size} height={size} className="-rotate-[225deg]" aria-hidden>
        <defs>
          <linearGradient id={`ring-${band.key}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={band.color} stopOpacity="0.55" />
            <stop offset="55%" stopColor={band.color} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
          </linearGradient>
          <filter id={`glow-${band.key}`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.075)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
        />
        {/* tick marks */}
        {Array.from({ length: 28 }).map((_, i) => {
          const ang = (i / 27) * 270 * (Math.PI / 180);
          const rr = r + stroke / 2 + 5;
          const x1 = size / 2 + Math.cos(ang) * rr;
          const y1 = size / 2 + Math.sin(ang) * rr;
          const x2 = size / 2 + Math.cos(ang) * (rr + (i % 7 === 0 ? 6 : 3));
          const y2 = size / 2 + Math.sin(ang) * (rr + (i % 7 === 0 ? 6 : 3));
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={i / 27 <= pct ? band.color : "rgba(255,255,255,0.16)"}
              strokeWidth={i % 7 === 0 ? 1.6 : 1}
              strokeLinecap="round"
              opacity={i / 27 <= pct ? 0.95 : 0.5}
            />
          );
        })}
        {/* value arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#ring-${band.key})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          filter={`url(#glow-${band.key})`}
          initial={{ strokeDasharray: `0 ${c}` }}
          animate={{ strokeDasharray: `${dash * pct} ${c}` }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: delay / 1000 }}
        />
      </svg>

      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="tnum text-[46px] font-semibold leading-none text-white" style={{ textShadow: `0 0 34px ${band.color}55` }}>
            {shown}
            <span className="text-[18px] font-normal text-white/35">/100</span>
          </div>
          <div className="mt-2 text-[11px] uppercase tracking-[0.22em] text-white/40">{label}</div>
          {showBand && (
            <div
              className="mt-1.5 text-[13px] font-semibold"
              style={{ color: band.color }}
            >
              {band.label}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
