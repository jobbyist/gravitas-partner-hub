import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Crown, FileCheck2, ShieldCheck } from "lucide-react";
import { GravitasHeader } from "@/components/GravitasHeader";

export const Route = createFileRoute("/founding-members")({
  head: () => ({
    meta: [
      { title: "Founding Members Programme — Gravitas Partners" },
      {
        name: "description",
        content:
          "Apply to join the Gravitas Founding Members Programme — a limited cohort of principal partners investing alongside Gravitas Industries.",
      },
      {
        property: "og:title",
        content: "Founding Members Programme — Gravitas Partners",
      },
      {
        property: "og:description",
        content:
          "A limited cohort of principal partners investing alongside Gravitas Industries. Apply for consideration.",
      },
    ],
  }),
  component: FoundingMembersPage,
});

function FoundingMembersPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <GravitasHeader />

      <section className="relative overflow-hidden bg-hero">
        <div className="relative mx-auto max-w-5xl px-6 pb-16 pt-16 lg:px-10 lg:pb-20 lg:pt-24">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Ecosystem
          </Link>

          <div className="mt-8 flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary animate-pulse-glow">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Live intake
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-surface-elevated">
              <Crown className="h-5 w-5 text-primary" strokeWidth={1.5} />
            </div>
          </div>

          <h1 className="mt-6 max-w-3xl font-display text-4xl font-light leading-tight text-foreground md:text-6xl">
            The Founding Members Programme
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            A discreet cohort of principal partners taking equity participation in
            Gravitas Industries alongside the founding team. Each application is
            reviewed manually, typically within three business days.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-14 lg:px-10 lg:py-20">
        <div className="rounded-2xl border border-border bg-card-gradient p-8 shadow-card md:p-12">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-surface-elevated">
              <FileCheck2 className="h-5 w-5 text-primary" strokeWidth={1.5} />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary/90">
              Application
            </p>
          </div>
          <h2 className="mt-6 font-display text-2xl font-light text-foreground md:text-3xl">
            Submit your application
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            The existing Founding Members application form (secured via CustomJS
            Headless Forms) will be embedded here. On submission, a signed Application
            Package PDF is generated, your record is synchronised to our CRM and, on
            manual approval, you'll be invited to activate your Founding Members
            dashboard account.
          </p>

          <div className="mt-10 grid gap-4 rounded-xl border border-dashed border-border-strong bg-surface/60 p-6 md:p-8">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
              Application form embed
            </p>
            <p className="text-sm text-muted-foreground">
              Awaiting the CustomJS API key and form ID to complete the embed and
              wire it to the application pipeline.
            </p>
          </div>
        </div>

        <div className="mt-8 flex items-start gap-4 rounded-2xl border border-border bg-surface/50 p-6 md:p-8">
          <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-primary" strokeWidth={1.5} />
          <p className="text-sm leading-relaxed text-muted-foreground">
            All submissions are treated in strict confidence and governed by the
            Founding Members Charter &amp; Equity Governance Protocol. Retain your
            application reference number for future correspondence.
          </p>
        </div>
      </section>
    </div>
  );
}
