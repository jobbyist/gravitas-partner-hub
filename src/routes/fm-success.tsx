import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Download, Mail, ShieldCheck, Loader2, ArrowRight } from "lucide-react";
import { z } from "zod";
import { GravitasHeader } from "@/components/GravitasHeader";
import { getApplicationSummary } from "@/lib/fm.functions";

const search = z.object({ id: z.string().uuid().optional() });

export const Route = createFileRoute("/fm-success")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Application received — Gravitas Founding Members" },
      { name: "description", content: "Your Founding Members application has been received and is under manual review." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FmSuccessPage,
});

function FmSuccessPage() {
  const { id } = useSearch({ from: "/fm-success" });
  const fetchSummary = useServerFn(getApplicationSummary);
  const { data, isLoading, error } = useQuery({
    queryKey: ["fm-summary", id],
    queryFn: () => fetchSummary({ data: { id: id! } }),
    enabled: !!id,
    retry: 1,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <GravitasHeader />
      <section className="mx-auto max-w-3xl px-6 py-16 lg:px-10 lg:py-24">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-primary/40 bg-primary/10">
            <CheckCircle2 className="h-6 w-6 text-primary" strokeWidth={1.5} />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary/90">
            Application received
          </p>
        </div>

        <h1 className="mt-6 font-display text-4xl font-light leading-tight md:text-5xl">
          Thank you — your Founding Members application is under review.
        </h1>

        {!id && (
          <p className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive-foreground">
            No application reference was provided. If you were redirected from
            fm.gravitas.uno without an ID, please contact partnerships@gravitas.uno.
          </p>
        )}

        {isLoading && (
          <div className="mt-10 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Retrieving your application package…
          </div>
        )}

        {error && (
          <p className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive-foreground">
            We couldn't locate that application reference. Please contact partnerships@gravitas.uno with the reference number from your confirmation.
          </p>
        )}

        {data && (
          <>
            <div className="mt-10 rounded-2xl border border-border bg-card-gradient p-8 shadow-elegant">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">
                Application reference
              </p>
              <p className="mt-3 font-display text-3xl font-medium text-gradient-primary md:text-4xl">
                {data.referenceNumber}
              </p>
              <p className="mt-4 text-sm text-muted-foreground">
                Retain this reference for all future correspondence. Your provisional partner login
                is your email address ({data.email}) with the reference number as your temporary
                password — access is unlocked only after manual approval.
              </p>

              {data.pdfUrl ? (
                <a
                  href={data.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:bg-primary-glow"
                >
                  <Download className="h-4 w-4" /> Download Application Package (PDF)
                </a>
              ) : (
                <p className="mt-6 text-sm text-muted-foreground">
                  Your application package is being generated. Refresh in a moment.
                </p>
              )}
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <InfoCard
                icon={<Mail className="h-5 w-5 text-primary" strokeWidth={1.5} />}
                title="Manual review, ~3 business days"
                body="Our partnerships team reviews every application by hand. You'll receive an onboarding email at the address on file when a decision has been made."
              />
              <InfoCard
                icon={<ShieldCheck className="h-5 w-5 text-primary" strokeWidth={1.5} />}
                title="Onboarding email"
                body="Approved applicants receive a dashboard invitation, a secure PayPal payment link and instructions to activate the Founding Members portal."
              />
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-white/5 px-4 py-2.5 text-sm font-semibold uppercase tracking-[0.2em] text-foreground transition hover:border-primary/40 hover:text-primary"
              >
                Partner sign-in <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/" className="text-sm text-muted-foreground transition hover:text-primary">
                Return to the Gravitas ecosystem
              </Link>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function InfoCard({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface/50 p-6">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-surface-elevated">
        {icon}
      </div>
      <h3 className="mt-4 font-display text-lg font-medium">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}
