"use client";

import { forwardRef } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "ghost" | "outline" | "danger" | "subtle";
type Size = "sm" | "md" | "lg";

const base =
  "group relative inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-45 select-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-teal-300 to-teal-500 text-ink-950 shadow-[0_10px_30px_-10px_rgba(94,234,212,0.7)] hover:shadow-[0_16px_44px_-10px_rgba(94,234,212,0.85)] hover:brightness-110 active:scale-[0.98]",
  ghost:
    "text-white/70 hover:text-white hover:bg-white/[0.06] active:scale-[0.98]",
  outline:
    "border border-white/15 bg-white/[0.03] text-white/85 backdrop-blur hover:border-teal-300/45 hover:bg-teal-300/[0.07] hover:text-white active:scale-[0.98]",
  danger:
    "border border-rose-400/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20 hover:border-rose-400/50 active:scale-[0.98]",
  subtle:
    "bg-white/[0.06] text-white/85 hover:bg-white/[0.1] active:scale-[0.98]",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[12.5px]",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-[15px]",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  href?: string;
  external?: boolean;
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", href, external, loading, children, disabled, ...props },
  ref
) {
  const cls = cn(base, variants[variant], sizes[size], className);

  const inner = (
    <>
      {loading && (
        <span className="mr-0.5 h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
      <span className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "linear-gradient(110deg, transparent 20%, rgba(255,255,255,0.22) 45%, transparent 70%)",
          backgroundSize: "220% 100%",
          animation: "shine-x 1.6s linear infinite",
        }}
      />
    </>
  );

  if (href) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noreferrer noopener" className={cls}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }

  return (
    <button ref={ref} className={cls} disabled={disabled || loading} {...props}>
      {inner}
    </button>
  );
});

export default Button;
