import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  LayoutDashboard, FileText, Bell, Wallet, User, LifeBuoy, LogOut, ShieldCheck,
  Loader2, CreditCard, Clock, CheckCircle2, Download,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import logoWhite from "@/assets/gravitas-logo-white.svg";
import { getMyMembership } from "@/lib/fm.functions";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Partner Dashboard — Gravitas" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const navigate = useNavigate();
  const { user } = Route.useRouteContext();
  const fn = useServerFn(getMyMembership);
  const { data, isLoading } = useQuery({ queryKey: ["membership"], queryFn: () => fn() });

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <img src={logoWhite} alt="Gravitas" className="h-7" />
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.28em] text-primary/90 md:inline">
              Partner Portal
            </span>
          </div>
          <button onClick={signOut}
            className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition hover:border-primary/40 hover:text-primary">
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading your portal…</div>
        ) : (
          <MemberView data={data!} email={user.email ?? ""} />
        )}
      </div>
    </div>
  );
}

function MemberView({ data, email }: { data: NonNullable<Awaited<ReturnType<typeof getMyMembership>>>; email: string }) {
  const app = data.application;
  const isFm = data.isFoundingMember;
  const isPending = data.isPendingMember && !isFm;
  const isApplicant = !isFm && !isPending;

  return (
    <>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-primary/90">Welcome back</p>
          <h1 className="mt-3 font-display text-3xl font-light md:text-5xl">{app?.full_name ?? email}</h1>
          {app?.reference_number && (
            <p className="mt-3 font-mono text-xs text-muted-foreground">Reference · <span className="text-primary">{app.reference_number}</span></p>
          )}
        </div>
        <StatusBanner isFm={isFm} isPending={isPending} isApplicant={isApplicant} status={app?.status} paymentStatus={app?.payment_status} />
      </div>

      {/* State-specific hero */}
      {isPending && app && (
        <div className="mt-10 rounded-2xl border border-gold/40 bg-gold/5 p-8 shadow-elegant md:p-10">
          <div className="flex items-center gap-3">
            <CreditCard className="h-5 w-5 text-gold" strokeWidth={1.5} />
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">Complete your onboarding</p>
          </div>
          <h2 className="mt-4 font-display text-2xl font-light md:text-3xl">
            {app.payment_status === "paid"
              ? "Payment received — awaiting final activation"
              : "Payment required to unlock your Founding Member dashboard"}
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            {app.payment_status === "paid"
              ? "Your payment has been verified. A Gravitas administrator will grant full dashboard access shortly."
              : "Complete your PayPal payment to move to the final activation step. Full dashboard access is granted manually after payment verification."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {app.paypal_payment_link && app.payment_status !== "paid" && (
              <a href={app.paypal_payment_link} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-3 text-sm font-semibold text-background shadow-elegant transition hover:opacity-90">
                <CreditCard className="h-4 w-4" /> Pay via PayPal
              </a>
            )}
            {(app as {pdfUrl?: string | null}).pdfUrl && (
              <a href={(app as {pdfUrl:string}).pdfUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-white/5 px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] hover:border-primary/40 hover:text-primary">
                <Download className="h-4 w-4" /> Application Package
              </a>
            )}
          </div>
        </div>
      )}

      {isApplicant && (
        <div className="mt-10 rounded-2xl border border-border bg-card-gradient p-8 shadow-elegant md:p-10">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-primary" strokeWidth={1.5} />
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">Manual review in progress</p>
          </div>
          <h2 className="mt-4 font-display text-2xl font-light md:text-3xl">Your application is under review</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Our partnerships team is reviewing your submission. You'll receive an onboarding email at <span className="text-foreground">{email}</span> once a decision has been made.
          </p>
        </div>
      )}

      {isFm && (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: LayoutDashboard, title: "Overview", desc: "Membership status & summary" },
            { icon: FileText, title: "Documents", desc: "Public, confidential & legal" },
            { icon: Wallet, title: "Payments & Invoices", desc: "Notarised copies & courier" },
            { icon: Bell, title: "Announcements", desc: "Updates from Gravitas" },
            { icon: LifeBuoy, title: "Support", desc: "Direct partnerships contact" },
            { icon: User, title: "Account Settings", desc: "Profile & security" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-border bg-card-gradient p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border-strong bg-surface-elevated">
                <Icon className="h-5 w-5 text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="mt-5 font-display text-lg font-medium">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      )}

      {!isFm && !app && (
        <div className="mt-10 rounded-2xl border border-border bg-surface/50 p-8">
          <p className="text-sm text-muted-foreground">
            No Founding Members application is linked to your account. If you believe this is an error,
            please contact <a className="text-primary" href="mailto:partnerships@gravitas.uno">partnerships@gravitas.uno</a>.
          </p>
          <Link to="/founding-members" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary hover:underline">
            View Founding Members Programme
          </Link>
        </div>
      )}
    </>
  );
}

function StatusBanner({ isFm, isPending, isApplicant, status, paymentStatus }: {
  isFm: boolean; isPending: boolean; isApplicant: boolean; status?: string; paymentStatus?: string;
}) {
  if (isFm) return (
    <div className="inline-flex items-center gap-2 self-start rounded-full border border-primary/50 bg-primary/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
      <CheckCircle2 className="h-3.5 w-3.5" /> Founding Member
    </div>
  );
  if (isPending) return (
    <div className="inline-flex items-center gap-2 self-start rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
      <ShieldCheck className="h-3.5 w-3.5" /> {paymentStatus === "paid" ? "Awaiting activation" : "Payment required"}
    </div>
  );
  if (isApplicant) return (
    <div className="inline-flex items-center gap-2 self-start rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
      <Clock className="h-3.5 w-3.5" /> {status ?? "Application pending"}
    </div>
  );
  return null;
}
