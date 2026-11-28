"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ScanLine, LayoutDashboard, GitCompareArrows, Landmark, ShieldCheck, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getHealth, backendOnline } from "@/lib/api";

const LINKS = [
  { href: "/scan", label: "Scan", icon: ScanLine },
  { href: "/dashboard", label: "Reports", icon: LayoutDashboard },
  { href: "/compare", label: "Compare", icon: GitCompareArrows },
  { href: "/benchmarks", label: "Benchmarks", icon: Landmark },
  { href: "/privacy", label: "Privacy", icon: ShieldCheck },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="RentGuard home">
      <span className="relative grid h-9 w-9 place-items-center">
        {/* seal */}
        <svg viewBox="0 0 40 40" className="absolute inset-0 h-9 w-9" aria-hidden>
          <defs>
            <linearGradient id="lg-seal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#5EEAD4" />
              <stop offset="100%" stopColor="#818CF8" />
            </linearGradient>
          </defs>
          <path
            d="M20 2.6 34 8v11.4c0 8.3-5.6 15.2-14 17.9C11.6 34.6 6 27.7 6 19.4V8L20 2.6Z"
            fill="none"
            stroke="url(#lg-seal)"
            strokeWidth="1.7"
            className="transition-all duration-500 group-hover:[filter:drop-shadow(0_0_6px_rgba(94,234,212,0.8))]"
          />
          <path
            d="M13.6 20.4l4.2 4.3 8.6-9"
            fill="none"
            stroke="url(#lg-seal)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ strokeDasharray: 26, animation: "draw-stroke 2.6s ease-in-out infinite alternate", ["--dash" as string]: 26 }}
          />
        </svg>
      </span>
      {!compact && (
        <span className="text-[15.5px] font-semibold tracking-tight text-white">
          Rent<span className="text-teal-300">Guard</span>
        </span>
      )}
    </Link>
  );
}

export default function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    getHealth().then(() => setOnline(backendOnline()));
  }, []);

  return (
    <header
      className={cn(
        "no-print sticky top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-white/8 bg-ink-950/72 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => {
              const active = pathname?.startsWith(l.href);
              const Icon = l.icon;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors",
                    active ? "text-white" : "text-white/50 hover:text-white/85"
                  )}
                >
                  <Icon size={14.5} strokeWidth={1.9} />
                  {l.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 -z-10 rounded-lg border border-teal-300/25 bg-teal-300/[0.08]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span
            className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-white/55 sm:inline-flex"
            title={online ? "Connected to your FastAPI backend" : "Demo data — backend not reachable"}
          >
            <span className="relative flex h-1.5 w-1.5">
              <span
                className={cn(
                  "absolute inline-flex h-full w-full animate-ping rounded-full opacity-70",
                  online ? "bg-emerald-400" : "bg-amber-400"
                )}
              />
              <span
                className={cn(
                  "relative inline-flex h-1.5 w-1.5 rounded-full",
                  online ? "bg-emerald-400" : "bg-amber-400"
                )}
              />
            </span>
            {online ? "Live backend" : "Demo mode"}
          </span>

          <Link
            href="/scan"
            className="hidden h-9 items-center gap-2 rounded-xl bg-gradient-to-b from-teal-300 to-teal-500 px-4 text-[13px] font-semibold text-ink-950 shadow-[0_10px_30px_-12px_rgba(94,234,212,0.8)] transition-all hover:brightness-110 sm:inline-flex"
          >
            <ScanLine size={15} strokeWidth={2.2} />
            Scan agreement
          </Link>

          <button
            className="grid h-9 w-9 place-items-center rounded-lg border border-white/12 text-white/70 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="overflow-hidden border-t border-white/8 bg-ink-950/95 backdrop-blur-xl lg:hidden"
        >
          <div className="mx-auto grid max-w-7xl gap-1 px-4 py-3">
            {LINKS.map((l) => {
              const Icon = l.icon;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm",
                    pathname?.startsWith(l.href)
                      ? "bg-teal-300/10 text-teal-100"
                      : "text-white/65"
                  )}
                >
                  <Icon size={16} />
                  {l.label}
                </Link>
              );
            })}
          </div>
        </motion.div>
      )}
    </header>
  );
}
