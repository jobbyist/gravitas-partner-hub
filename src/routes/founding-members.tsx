import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Crown, FileCheck2, ShieldCheck, Sparkles } from "lucide-react";
import { GravitasHeader } from "@/components/GravitasHeader";

const APPLICATION_URL = "https://fm.gravitas.uno";

export const Route = createFileRoute("/founding-members")({
  head: () => ({
    meta: [
      { title: "Founding Members Programme — Gravitas Partners" },
      {
        name: "description",
        content:
          "Apply to join the Gravitas Founding Members Programme — a limited cohort of principal partners investing alongside Gravitas Industries.",
      },
      { property: "og:title", content: "Founding Members Programme — Gravitas Partners" },
      {
        property: "og:description",
        content:
          "A limited cohort of principal partners investing alongside Gravitas Industries. Apply for consideration.",
      },
    ],
  }),
  component: FoundingMembersPage,
});

const pillars = [
  {
    icon: Crown,
    title: "Principal equity participation",
    body: "Direct equity in Gravitas Industries alongside the founding team, with founding-tier governance rights.",
  },
  {
    icon: ShieldCheck,
    title: "Governed & confidential",
    body: "Every application is reviewed manually and handled under the Founding Members Charter & Equity Governance Protocol.",
  },
  {
    icon: FileCheck2,
    title: "Signed Application Package",
    body: "On submission a notarised-format Application Package PDF is generated and issued with your unique reference number.",
  },
];

function FoundingMembersPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <GravitasHeader />

      <section className="relative overflow-hidden bg-hero">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.72_0.13_158/0.15),transparent_60%)]" />
        <div className="relative mx-auto max-w-5xl px-6 pb-20 pt-16 lg:px-10 lg:pb-28 lg:pt-24">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Ecosystem
          </Link>

          <div className="mt-8 flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary animate-pulse-glow">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Live intake — limited cohort
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-surface-elevated">
              <Crown className="h-5 w-5 text-primary" strokeWidth={1.5} />
            </div>
          </div>

          <h1 className="mt-8 max-w-3xl font-display text-4xl font-light leading-tight md:text-6xl">
            The{" "}
            <span className="text-gradient-primary italic inline-block pr-[0.15em]">
              Founding Members
            </span>{" "}
            Programme
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            A discreet cohort of principal partners taking equity participation in
            Gravitas Industries alongside the founding team. Applications are reviewed
            manually and, on approval, unlock your Founding Members dashboard, payment
            instructions and signed Application Package.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href={APPLICATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:bg-primary-glow"
            >
              Begin your application
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">
              opens at fm.gravitas.uno
            </p>
          </div>

          <p className="mt-6 max-w-xl text-xs text-muted-foreground">
            On submission you'll be returned to partners.gravitas.uno with your unique
            reference number and signed Application Package PDF.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16 lg:px-10 lg:py-24">
        <div className="grid gap-6 md:grid-cols-3">
          {pillars.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-border bg-card-gradient p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border-strong bg-surface-elevated">
                <Icon className="h-5 w-5 text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="mt-5 font-display text-lg font-medium">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-border bg-card-gradient p-8 shadow-elegant md:p-12">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-primary" strokeWidth={1.5} />
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary/90">
              What happens next
            </p>
          </div>
          <ol className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground md:text-base">
            <li><span className="font-semibold text-foreground">1.</span> Complete the intake form at{" "}
              <a className="text-primary hover:underline" href={APPLICATION_URL}>fm.gravitas.uno</a>.
            </li>
            <li><span className="font-semibold text-foreground">2.</span> You'll be redirected back here with a confirmation, your reference number and a downloadable Application Package PDF.</li>
            <li><span className="font-semibold text-foreground">3.</span> The Gravitas partnerships team reviews your application (typically within three business days).</li>
            <li><span className="font-semibold text-foreground">4.</span> On approval you receive an onboarding email with your dashboard invitation and a secure PayPal payment link.</li>
            <li><span className="font-semibold text-foreground">5.</span> Once payment is verified, an administrator unlocks full Founding Members dashboard access.</li>
          </ol>

          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href={APPLICATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:bg-primary-glow"
            >
              Start application <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-white/5 px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-foreground transition hover:border-primary/40 hover:text-primary"
            >
              Partner sign-in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
