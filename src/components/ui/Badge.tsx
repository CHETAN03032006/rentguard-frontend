import { cn } from "@/lib/utils";
import { SEVERITY_META } from "@/lib/categories";
import type { Severity } from "@/lib/types";

export function Badge({
  children,
  className,
  tone = "neutral",
  dot = false,
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "neutral" | "teal" | "amber" | "rose" | "violet" | "blue";
  dot?: boolean;
}) {
  const tones: Record<string, string> = {
    neutral: "border-white/12 bg-white/[0.05] text-white/70",
    teal: "border-teal-300/30 bg-teal-300/10 text-teal-200",
    amber: "border-amber-300/30 bg-amber-300/10 text-amber-200",
    rose: "border-rose-400/30 bg-rose-400/10 text-rose-200",
    violet: "border-violet-400/30 bg-violet-400/10 text-violet-200",
    blue: "border-blue-400/30 bg-blue-400/10 text-blue-200",
  };
  const dots: Record<string, string> = {
    neutral: "bg-white/50",
    teal: "bg-teal-300",
    amber: "bg-amber-300",
    rose: "bg-rose-400",
    violet: "bg-violet-400",
    blue: "bg-blue-400",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        tones[tone],
        className
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dots[tone])} />}
      {children}
    </span>
  );
}

export function SeverityBadge({
  severity,
  className,
  showDot = true,
}: {
  severity: Severity;
  className?: string;
  showDot?: boolean;
}) {
  const m = SEVERITY_META[severity];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em]",
        m.bg,
        m.border,
        m.color,
        className
      )}
    >
      {showDot && (
        <span className="relative flex h-1.5 w-1.5">
          {severity === "critical" && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
          )}
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      )}
      {m.label}
    </span>
  );
}

export function Pill({
  active,
  children,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-all duration-200",
        active
          ? "border-teal-300/50 bg-teal-300/12 text-teal-100 shadow-[0_0_20px_-6px_rgba(94,234,212,0.6)]"
          : "border-white/12 bg-white/[0.03] text-white/55 hover:border-white/25 hover:text-white/85",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
