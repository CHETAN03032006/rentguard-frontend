"use client";

import { useEffect, useRef } from "react";

/**
 * ParticleCanvas — an ink-mote field with proximity links, plus a handful of
 * larger "document glyph" particles. Runs on a single <canvas> with a rAF loop,
 * DPR-capped at 2, paused when the tab is hidden, and fully disabled when the
 * user prefers reduced motion.
 */

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: number;
  a: number;
  glyph?: string;
  spin?: number;
  rot?: number;
}

const GLYPHS = ["§", "¶", "₹", "✎", "☰", "✓", "%", "†", "‡"];

export default function ParticleCanvas({
  density = 1,
  className = "",
}: {
  density?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let particles: P[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      const area = (w * h) / 1000;
      const count = Math.round(Math.min(140, Math.max(34, area * 0.055)) * density);
      particles = new Array(count).fill(0).map(() => {
        const isGlyph = Math.random() < 0.16;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -0.05 - Math.random() * 0.22,
          r: isGlyph ? 7 + Math.random() * 7 : 0.6 + Math.random() * 1.5,
          // 168 = teal, 250 = violet/indigo, 214 = blue
          hue: [168, 250, 214, 190][Math.floor(Math.random() * 4)],
          a: isGlyph ? 0.05 + Math.random() * 0.09 : 0.18 + Math.random() * 0.5,
          glyph: isGlyph ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)] : undefined,
          spin: (Math.random() - 0.5) * 0.004,
          rot: Math.random() * Math.PI,
        };
      });
    }

    function onMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }
    function onLeave() {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    }

    let t = 0;
    function frame() {
      if (!ctx) return;
      t += 1;
      ctx.clearRect(0, 0, w, h);

      // proximity links
      const LINK = 118;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const o = (1 - Math.sqrt(d2) / LINK) * 0.1;
            ctx.strokeStyle = `hsla(${(p.hue + q.hue) / 2}, 70%, 68%, ${o})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        // gentle pointer repulsion — feels alive, never distracting
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 150 * 150 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = ((150 - d) / 150) * 0.42;
            p.vx += (dx / d) * f * 0.12;
            p.vy += (dy / d) * f * 0.12;
          }
        }

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.995;
        p.vy = p.vy * 0.995 + (p.glyph ? -0.0004 : -0.0009);

        if (p.rot !== undefined && p.spin) p.rot += p.spin;

        if (p.y < -30) {
          p.y = h + 20;
          p.x = Math.random() * w;
        }
        if (p.y > h + 40) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        if (p.x < -30) p.x = w + 20;
        if (p.x > w + 30) p.x = -20;

        const twinkle = 0.78 + 0.22 * Math.sin(t * 0.02 + p.x * 0.01);

        if (p.glyph) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot ?? 0);
          ctx.font = `${p.r * 1.7}px "Iowan Old Style", Georgia, serif`;
          ctx.fillStyle = `hsla(${p.hue}, 62%, 74%, ${p.a * twinkle})`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(p.glyph, 0, 0);
          ctx.restore();
        } else {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
          g.addColorStop(0, `hsla(${p.hue}, 85%, 72%, ${p.a * twinkle})`);
          g.addColorStop(1, `hsla(${p.hue}, 85%, 60%, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(frame);
    }

    function onVisibility() {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf) {
        raf = requestAnimationFrame(frame);
      }
    }

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
