import { Link } from "@tanstack/react-router";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type BadgeVariant = "live" | "soon" | "secure" | "admin" | "growth" | null;

interface EcosystemCardProps {
  to: string;
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  badge?: BadgeVariant;
  featured?: boolean;
  children?: ReactNode;
}

function Badge({ variant }: { variant: Exclude<BadgeVariant, null> }) {
  if (variant === "live") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary animate-pulse-glow">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        Live
      </span>
    );
  }
  if (variant === "soon") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
        Coming Soon
      </span>
    );
  }
  const map: Record<string, string> = {
    secure: "Secure Access",
    admin: "Restricted",
    growth: "Open",
  };
  const tone: Record<string, string> = {
    secure: "border-border-strong bg-white/5 text-foreground/80",
    admin: "border-destructive/40 bg-destructive/10 text-destructive-foreground/90",
    growth: "border-border-strong bg-white/5 text-foreground/80",
  };
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${tone[variant]}`}
    >
      {map[variant]}
    </span>
  );
}

export function EcosystemCard({
  to,
  icon: Icon,
  eyebrow,
  title,
  description,
  cta,
  badge = null,
  featured = false,
}: EcosystemCardProps) {
  return (
    <Link
      to={to}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card-gradient p-8 shadow-card transition-all duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-elegant ${
        featured ? "md:col-span-2 md:row-span-1 md:p-10" : ""
      }`}
    >
      {/* subtle radial glow on hover */}
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(circle_at_20%_10%,oklch(0.72_0.13_158/0.18),transparent_55%)]" />

      <div className="relative flex items-start justify-between">
        <div
          className={`flex items-center justify-center rounded-xl border border-border-strong bg-surface-elevated ${
            featured ? "h-14 w-14" : "h-12 w-12"
          }`}
        >
          <Icon
            className={`text-primary ${featured ? "h-7 w-7" : "h-6 w-6"}`}
            strokeWidth={1.5}
          />
        </div>
        {badge && <Badge variant={badge} />}
      </div>

      <div className="relative mt-8 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary/80">
          {eyebrow}
        </p>
        <h3
          className={`mt-3 font-display font-light text-foreground ${
            featured ? "text-3xl md:text-4xl" : "text-2xl"
          }`}
        >
          {title}
        </h3>
        <p
          className={`mt-4 text-sm leading-relaxed text-muted-foreground ${
            featured ? "md:text-base md:max-w-xl" : ""
          }`}
        >
          {description}
        </p>
      </div>

      <div className="relative mt-8 flex items-center justify-between">
        <span className="text-sm font-medium text-foreground/90 transition-colors group-hover:text-primary">
          {cta}
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border-strong bg-white/5 transition-all group-hover:border-primary/50 group-hover:bg-primary/10">
          <ArrowUpRight className="h-4 w-4 text-foreground/80 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
        </span>
      </div>
    </Link>
  );
}
