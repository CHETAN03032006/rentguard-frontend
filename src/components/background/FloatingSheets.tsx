"use client";

import { useMemo } from "react";
import { seeded } from "@/lib/utils";

/**
 * FloatingSheets — parchment agreement pages drifting on the black canvas.
 * Each sheet is pure inline SVG (ruled lines, a folded corner, a redaction bar
 * and a signature line), so nothing loads from the network. Deterministic
 * positions via a seeded PRNG keep the layout identical between SSR and the
 * first client paint — no hydration flicker.
 */

const SHEET = ({ tone }: { tone: string }) => (
  <svg viewBox="0 0 120 160" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* page body */}
    <path
      d="M6 3h86l22 22v129a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V9a6 6 0 0 1 6-6Z"
      fill={tone}
      stroke="rgba(255,255,255,0.16)"
      strokeWidth="0.9"
    />
    {/* folded corner */}
    <path d="M92 3l22 22H98a6 6 0 0 1-6-6V3Z" fill="rgba(255,255,255,0.22)" />
    {/* title bar */}
    <rect x="14" y="22" width="52" height="4" rx="2" fill="rgba(255,255,255,0.42)" />
    <rect x="14" y="31" width="34" height="3" rx="1.5" fill="rgba(255,255,255,0.2)" />
    {/* ruled clause lines */}
    {Array.from({ length: 12 }).map((_, i) => (
      <rect
        key={i}
        x="14"
        y={44 + i * 8}
        width={i % 4 === 3 ? 54 : 92 - (i % 3) * 9}
        height="2.4"
        rx="1.2"
        fill="rgba(255,255,255,0.17)"
      />
    ))}
    {/* a highlighted risky clause */}
    <rect x="11" y="59" width="98" height="9" rx="2" fill="rgba(251,113,133,0.32)" />
    <rect x="14" y="62" width="88" height="2.6" rx="1.3" fill="rgba(255,255,255,0.5)" />
    {/* redaction bar (PII) */}
    <rect x="14" y="103" width="46" height="6" rx="1.5" fill="rgba(2,4,10,0.85)" />
    {/* signature line + squiggle */}
    <rect x="14" y="142" width="52" height="1" fill="rgba(255,255,255,0.34)" />
    <path
      d="M16 140c5-8 9 4 13-2s6 6 10 0 6 4 9-1"
      stroke="rgba(94,234,212,0.75)"
      strokeWidth="1.4"
      strokeLinecap="round"
      fill="none"
    />
    {/* stamp */}
    <circle
      cx="94"
      cy="136"
      r="12"
      stroke="rgba(244,114,182,0.5)"
      strokeWidth="1.4"
      fill="none"
    />
    <circle
      cx="94"
      cy="136"
      r="8.5"
      stroke="rgba(244,114,182,0.32)"
      strokeWidth="1"
      fill="none"
    />
  </svg>
);

export default function FloatingSheets({
  count = 9,
  opacity = 1,
}: {
  count?: number;
  opacity?: number;
}) {
  const sheets = useMemo(() => {
    const rnd = seeded("rentguard-sheets-v3");
    return Array.from({ length: count }).map((_, i) => {
      const depth = rnd(); // 0 = far, 1 = near
      const size = 90 + depth * 260;
      return {
        id: i,
        left: rnd() * 100,
        top: rnd() * 100,
        size,
        rot: (rnd() - 0.5) * 46,
        dx: (rnd() - 0.5) * 70,
        dy: -(24 + rnd() * 60),
        dur: 22 + rnd() * 30,
        delay: -rnd() * 30,
        // deeper sheets are dimmer and blurrier → parallax depth
        op: (0.05 + depth * 0.13) * opacity,
        blur: (1 - depth) * 2.6,
        tone: i % 3 === 0 ? "rgba(243,238,227,0.10)" : "rgba(226,232,240,0.075)",
        z: Math.round(depth * 10),
      };
    });
  }, [count, opacity]);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {sheets.map((s) => (
        <div
          key={s.id}
          className="animate-float-sheet absolute"
          style={
            {
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size * 1.333,
              opacity: s.op,
              filter: `blur(${s.blur}px)`,
              zIndex: s.z,
              "--rot": `${s.rot}deg`,
              "--dx": `${s.dx}px`,
              "--dy": `${s.dy}px`,
              "--dur": `${s.dur}s`,
              animationDelay: `${s.delay}s`,
            } as React.CSSProperties
          }
        >
          <SHEET tone={s.tone} />
        </div>
      ))}
    </div>
  );
}
