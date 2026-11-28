import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
  glow = false,
  hover = false,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & { glow?: boolean; hover?: boolean }) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border border-white/10 bg-white/[0.035] backdrop-blur-xl",
        glow && "shadow-glow",
        hover &&
          "transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.055] hover:shadow-card",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  icon,
  action,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4 border-b border-white/8 p-5", className)}>
      <div className="flex items-start gap-3">
        {icon && (
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-teal-200">
            {icon}
          </span>
        )}
        <div>
          <h3 className="text-[15px] font-semibold text-white">{title}</h3>
          {subtitle && <p className="mt-1 text-[13px] leading-relaxed text-white/50">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("p-5", className)}>{children}</div>;
}

/** Decorative corner ticks, gives cards a "drafting" feel. */
export function CornerTicks({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      <span className="absolute left-2 top-2 h-3 w-3 border-l border-t border-teal-300/40" />
      <span className="absolute right-2 top-2 h-3 w-3 border-r border-t border-teal-300/40" />
      <span className="absolute bottom-2 left-2 h-3 w-3 border-b border-l border-teal-300/40" />
      <span className="absolute bottom-2 right-2 h-3 w-3 border-b border-r border-teal-300/40" />
    </span>
  );
}
