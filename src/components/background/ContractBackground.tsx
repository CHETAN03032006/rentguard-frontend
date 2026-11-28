"use client";

import { useEffect, useState } from "react";
import ParticleCanvas from "./ParticleCanvas";
import FloatingSheets from "./FloatingSheets";
import SignatureStrokes from "./SignatureStrokes";
import GridFloor from "./GridFloor";

/**
 * ContractBackground — the master ambient layer.
 *
 * Stack (back → front):
 *   1. Base black + noise grain
 *   2. GridFloor: aurora glows, perspective desk grid, vignette
 *   3. ParticleCanvas: ink motes, proximity links, document glyphs (§ ¶ ₹ ✎)
 *   4. FloatingSheets: drifting parchment agreement pages with redaction bars
 *   5. SignatureStrokes: self-drawing cursive pen strokes
 *   6. ScanLine: an occasional OCR sweep across the whole viewport
 *
 * It is `fixed inset-0 -z-10` so pages just render content on top of it.
 * Everything is disabled under `prefers-reduced-motion` (see globals.css).
 */
export default function ContractBackground({
  variant = "full",
}: {
  /** "full" for marketing pages, "calm" for the report/reading surfaces. */
  variant?: "full" | "calm";
}) {
  const [mounted, setMounted] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);

  useEffect(() => {
    setMounted(true);
    if (variant !== "full") return;
    // Retrigger the OCR sweep every ~14s.
    const id = setInterval(() => setSweepKey((k) => k + 1), 14000);
    return () => clearInterval(id);
  }, [variant]);

  const calm = variant === "calm";

  return (
    <div
      aria-hidden
      className="bg-fx pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink-950"
    >
      {/* 1 — grain */}
      <div
        className="absolute inset-0 opacity-[0.16] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
        }}
      />

      {/* 2 — glows + grid */}
      <GridFloor />

      {/* 3 — particles */}
      <ParticleCanvas density={calm ? 0.45 : 1} />

      {/* 4 — floating agreement sheets */}
      <FloatingSheets count={calm ? 5 : 10} opacity={calm ? 0.6 : 1} />

      {/* 5 — self-drawing signatures */}
      <SignatureStrokes count={calm ? 3 : 6} />

      {/* 6 — OCR sweep */}
      {mounted && !calm && (
        <div key={sweepKey} className="absolute inset-0">
          <div
            className="absolute inset-x-0 h-[26vh] animate-scan-line"
            style={{
              background:
                "linear-gradient(to bottom, transparent, rgba(94,234,212,0.045) 42%, rgba(94,234,212,0.12) 50%, rgba(94,234,212,0.045) 58%, transparent)",
            }}
          />
          <div
            className="absolute inset-x-0 h-px animate-scan-line"
            style={{
              background:
                "linear-gradient(to right, transparent, rgba(94,234,212,0.65), transparent)",
              boxShadow: "0 0 22px rgba(94,234,212,0.55)",
            }}
          />
        </div>
      )}

      {/* top/bottom fade so content never fights the art */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink-950 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-ink-950 via-ink-950/70 to-transparent" />
    </div>
  );
}
