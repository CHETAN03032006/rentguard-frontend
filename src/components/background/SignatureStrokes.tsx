"use client";

import { useMemo } from "react";
import { seeded } from "@/lib/utils";

/**
 * SignatureStrokes — cursive pen strokes that write themselves across the
 * black background on a loop, like an invisible hand signing agreements.
 * Uses stroke-dasharray/dashoffset (the `.animate-draw-stroke` utility in
 * globals.css) with staggered delays and a long idle gap so it reads as an
 * occasional flourish rather than constant motion.
 */

const PATHS = [
  // flowing signature
  "M4 62c14-38 26 14 38-18s22 26 34-6 20 22 32-8 22 18 34-10",
  // initial + underline
  "M8 70c10-46 24 20 36-24 8-30 18 10 26-6m-58 44c40 10 78 6 118-6",
  // rubber-stamp arc
  "M20 40a46 46 0 1 1 92 0a46 46 0 1 1-92 0m18 0h56",
  // squiggly approval tick
  "M10 66c16 6 24-30 40-24s18 40 36 34 26-44 44-38",
  // long ruling line with a hook
  "M6 30h150m-150 34h150m-150 34h120c14 0 18 14 6 18",
];

export default function SignatureStrokes({ count = 5 }: { count?: number }) {
  const strokes = useMemo(() => {
    const rnd = seeded("rentguard-signatures-v2");
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      d: PATHS[i % PATHS.length],
      left: rnd() * 88,
      top: rnd() * 84,
      w: 160 + rnd() * 260,
      rot: (rnd() - 0.5) * 30,
      hue: rnd() > 0.55 ? 168 : rnd() > 0.3 ? 250 : 330,
      op: 0.07 + rnd() * 0.14,
      dash: 420 + Math.round(rnd() * 260),
      dur: 3.2 + rnd() * 2.6,
      delay: rnd() * 14,
      cycle: 16 + rnd() * 18,
    }));
  }, [count]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {strokes.map((s) => (
        <svg
          key={s.id}
          viewBox="0 0 170 110"
          className="absolute"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.w,
            transform: `rotate(${s.rot}deg)`,
            opacity: s.op,
          }}
        >
          <path
            d={s.d}
            fill="none"
            stroke={`hsl(${s.hue} 78% 68%)`}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={
              {
                "--dash": s.dash,
                strokeDasharray: s.dash,
                animation: `draw-stroke ${s.dur}s cubic-bezier(.65,.05,.36,1) ${s.delay}s infinite`,
                animationDirection: "normal",
                // fade out then redraw so it loops gracefully
                filter: `drop-shadow(0 0 6px hsl(${s.hue} 80% 60% / .55))`,
              } as React.CSSProperties
            }
          />
        </svg>
      ))}
    </div>
  );
}
