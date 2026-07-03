import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Building2 } from "lucide-react";
import { GravitasHeader } from "@/components/GravitasHeader";

export const Route = createFileRoute("/white-label")({
  head: () => ({
    meta: [
      { title: "White Label Programme — Gravitas Partners" },
      {
        name: "description",
        content:
          "A managed, brand-configurable deployment of the Gravitas infrastructure for institutional operators. Enrolment opens shortly.",
      },
    ],
  }),
  component: WhiteLabelPage,
});

function WhiteLabelPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <GravitasHeader />
      <section className="relative overflow-hidden bg-hero">
        <div className="relative mx-auto max-w-5xl px-6 pb-20 pt-16 lg:px-10 lg:pt-24">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Ecosystem
          </Link>
          <div className="mt-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border-strong bg-surface-elevated">
              <Building2 className="h-5 w-5 text-primary" strokeWidth={1.5} />
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
              Coming Soon
            </span>
          </div>
          <h1 className="mt-6 font-display text-4xl font-light md:text-6xl">
            Gravitas White Label Programme
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            A managed, brand-configurable deployment of the Gravitas infrastructure for
            licensed institutional operators. Registration of interest and enrolment
            criteria will open shortly.
          </p>
        </div>
      </section>
    </div>
  );
}
