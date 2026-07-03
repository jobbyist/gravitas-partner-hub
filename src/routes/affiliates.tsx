import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Users } from "lucide-react";
import { GravitasHeader } from "@/components/GravitasHeader";

export const Route = createFileRoute("/affiliates")({
  head: () => ({
    meta: [
      { title: "Affiliate Programme — Gravitas Partners" },
      {
        name: "description",
        content:
          "Introduce qualified partners to Gravitas and share in structured revenue participation.",
      },
    ],
  }),
  component: AffiliatesPage,
});

function AffiliatesPage() {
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
          <div className="mt-8 flex h-11 w-11 items-center justify-center rounded-lg border border-border-strong bg-surface-elevated">
            <Users className="h-5 w-5 text-primary" strokeWidth={1.5} />
          </div>
          <h1 className="mt-6 font-display text-4xl font-light md:text-6xl">
            Gravitas Affiliate Programme
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            A structured referral programme with audited attribution and transparent
            revenue participation. Detailed enrolment terms and application flow
            coming next.
          </p>
        </div>
      </section>
    </div>
  );
}
