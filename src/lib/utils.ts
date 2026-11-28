import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount?: number | null, opts: { compact?: boolean } = {}) {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return "—";
  try {
    if (opts.compact && Math.abs(amount) >= 1000) {
      const units = [
        { v: 1e7, s: "Cr" },
        { v: 1e5, s: "L" },
        { v: 1e3, s: "K" },
      ];
      for (const u of units) {
        if (Math.abs(amount) >= u.v) {
          return `₹${(amount / u.v).toFixed(amount / u.v >= 100 ? 0 : 1)}${u.s}`;
        }
      }
    }
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₹${amount}`;
  }
}

export function formatDate(iso?: string) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function clamp(n: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, n));
}

/** Deterministic pseudo-random from a string seed (stable demo values). */
export function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for non-secure contexts / older browsers.
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Splits extracted text into "lines" the document viewer can render, while
 * remembering each line's absolute char offsets so RedFlag.start/end can be
 * mapped onto specific highlighted ranges.
 */
export interface TextLine {
  text: string;
  start: number;
  end: number;
}

export function toLines(text: string): TextLine[] {
  const out: TextLine[] = [];
  let pos = 0;
  for (const raw of text.split("\n")) {
    out.push({ text: raw, start: pos, end: pos + raw.length });
    pos += raw.length + 1;
  }
  return out;
}

export interface Segment {
  text: string;
  flagId?: string;
  severity?: string;
}

/** Given a line and the flags overlapping it, produce highlightable segments. */
export function segmentLine(line: TextLine, ranges: { start: number; end: number; flagId: string; severity: string }[]): Segment[] {
  const hits = ranges
    .filter((r) => r.end > line.start && r.start < line.end)
    .sort((a, b) => a.start - b.start);

  if (!hits.length) return [{ text: line.text }];

  const segs: Segment[] = [];
  let cursor = line.start;
  for (const h of hits) {
    const s = Math.max(h.start, line.start);
    const e = Math.min(h.end, line.end);
    if (s > cursor) segs.push({ text: line.text.slice(cursor - line.start, s - line.start) });
    segs.push({
      text: line.text.slice(s - line.start, e - line.start),
      flagId: h.flagId,
      severity: h.severity,
    });
    cursor = Math.max(cursor, e);
  }
  if (cursor < line.end) segs.push({ text: line.text.slice(cursor - line.start) });
  return segs.filter((s) => s.text.length > 0);
}

export function initials(name?: string) {
  if (!name) return "RG";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
