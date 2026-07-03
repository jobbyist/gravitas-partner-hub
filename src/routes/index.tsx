import { createFileRoute } from "@tanstack/react-router";
import {
  Crown,
  Users,
  Building2,
  LayoutDashboard,
  ShieldCheck,
  Lock,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { Preloader } from "@/components/Preloader";
import { GravitasHeader } from "@/components/GravitasHeader";
import { EcosystemCard } from "@/components/EcosystemCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gravitas Partners — The Partner Ecosystem" },
      {
        name: "description",
        content:
          "Secure launchpad for the Gravitas Partner Ecosystem: Founding Members, Affiliate Program, White Label, Partner and Admin dashboards.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Preloader />
      <div className="relative min-h-screen bg-background text-foreground">
        <GravitasHeader />

        {/* Hero */}
        <section className="relative overflow-hidden bg-hero">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.72_0.13_158/0.15),transparent_60%)]" />
          <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-20 lg:px-10 lg:pb-32 lg:pt-28">
            <div className="animate-fade-up mx-auto max-w-3xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-primary/90">
                Gravitas Partner Ecosystem
              </p>
              <h1 className="mt-6 font-display text-4xl font-light leading-[1.05] text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
                Institutional partnerships,{" "}
                <span className="text-gradient-primary italic inline-block pr-[0.15em]">
                  crafted
                </span>{" "}
                for the long&nbsp;term.
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
                A discreet, secure gateway into the Gravitas Industries partner network.
                Access programmes, review documentation, manage equity participation and
                collaborate with our team from one refined portal.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <a
                  href="#ecosystem"
                  className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:bg-primary-glow"
                >
                  Explore the Ecosystem
                </a>
                <a
                  href="/founding-members"
                  className="inline-flex items-center justify-center rounded-md border border-border-strong bg-white/5 px-6 py-3 text-sm font-semibold text-foreground transition-all hover:border-primary/40 hover:bg-primary/10"
                >
                  Founding Members Programme
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Ecosystem grid */}
        <section id="ecosystem" className="relative mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-primary/90">
              The Ecosystem
            </p>
            <h2 className="mt-4 font-display text-3xl font-light text-foreground md:text-4xl">
              Five destinations. One institutional standard.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
              Select the destination relevant to your partnership. Each surface enforces
              its own governance, security and access permissions.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:gap-8">
            <EcosystemCard
              to="/founding-members"
              icon={Crown}
              eyebrow="Flagship Programme"
              title="Founding Members"
              description="A limited cohort of principal partners investing alongside Gravitas Industries. Formal application, notarised documentation and equity allocation, governed under the Founding Members Charter."
              cta="Begin your application"
              badge="live"
              featured
            />

            <EcosystemCard
              to="/affiliates"
              icon={Users}
              eyebrow="Referral Network"
              title="Affiliate Programme"
              description="Introduce qualified partners to the Gravitas ecosystem and share in structured revenue participation with transparent, audited attribution."
              cta="Join the network"
              badge="growth"
            />

            <EcosystemCard
              to="/white-label"
              icon={Building2}
              eyebrow="Institutional Partners"
              title="White Label Programme"
              description="A managed, brand-configurable deployment of the Gravitas infrastructure for licensed institutional operators. Enrolment opens shortly."
              cta="Register your interest"
              badge="soon"
            />

            <EcosystemCard
              to="/dashboard"
              icon={LayoutDashboard}
              eyebrow="Approved Partners"
              title="Partner Dashboard"
              description="Your secure operational hub. Review documentation, monitor investment status, request notarised copies and communicate directly with the Gravitas partnerships team."
              cta="Enter the portal"
              badge="secure"
            />

            <EcosystemCard
              to="/admin"
              icon={ShieldCheck}
              eyebrow="Internal Only"
              title="Admin Control Centre"
              description="Restricted control surface for authorised administrators. Manage applications, approvals, document releases, announcements and audit exceptions."
              cta="Administrator access"
              badge="admin"
            />
          </div>
        </section>

        {/* Trust / governance strip */}
        <section className="relative border-t border-border/60 bg-surface/40">
          <div className="pointer-events-none absolute inset-0 bg-gradient-radial opacity-40" />
          <div className="relative mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-primary/90">
                Governance & Trust
              </p>
              <h2 className="mt-4 font-display text-3xl font-light text-foreground md:text-4xl">
                Built for institutional discretion.
              </h2>
            </div>
            <div className="mt-14 grid gap-8 md:grid-cols-3">
              {[
                {
                  icon: Lock,
                  title: "Sovereign-grade security",
                  body: "Row-level access, signed URLs for every document, encrypted metadata and an immutable audit trail across the platform.",
                },
                {
                  icon: ScrollText,
                  title: "Formal documentation",
                  body: "Every application, NDA, indemnity and subscription is executed digitally, timestamped and preserved with a unique reference.",
                },
                {
                  icon: Sparkles,
                  title: "Long-term partnership",
                  body: "Members participate in Gravitas Industries' long-term equity narrative, with structured governance and ongoing reporting.",
                },
              ].map(({ icon: Icon, title, body }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-border bg-card-gradient p-8 shadow-card"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border-strong bg-surface-elevated">
                    <Icon className="h-5 w-5 text-primary" strokeWidth={1.5} />
                  </div>
                  <h3 className="mt-6 font-display text-lg font-medium text-foreground">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border/60 bg-background">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-10 text-xs text-muted-foreground md:flex-row lg:px-10">
            <p className="tracking-wide">
              © {new Date().getFullYear()} Gravitas Industries. All rights reserved.
            </p>
            <p className="font-display uppercase tracking-[0.32em]">
              partners.gravitas.uno
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}
