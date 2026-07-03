import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  FileText,
  Bell,
  Wallet,
  User,
  LifeBuoy,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import logoWhite from "@/assets/gravitas-logo-white.svg";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Partner Dashboard — Gravitas" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

const modules = [
  { icon: LayoutDashboard, title: "Overview", desc: "Membership status & summary" },
  { icon: FileText, title: "Documents", desc: "Public, confidential & legal" },
  { icon: Wallet, title: "Payments & Invoices", desc: "Notarised copies & courier" },
  { icon: Bell, title: "Announcements", desc: "Updates from Gravitas" },
  { icon: LifeBuoy, title: "Support", desc: "Direct partnerships contact" },
  { icon: User, title: "Account Settings", desc: "Profile & security" },
];

function DashboardPage() {
  const navigate = useNavigate();
  const { user } = Route.useRouteContext();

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
          <button
            onClick={signOut}
            className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition hover:border-primary/40 hover:text-primary"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-primary/90">
              Welcome back
            </p>
            <h1 className="mt-3 font-display text-3xl font-light md:text-5xl">
              {user.email}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Application status and equity documentation will appear here once your
              record is provisioned.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
            <ShieldCheck className="h-3.5 w-3.5" /> Application Pending
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {modules.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-border bg-card-gradient p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border-strong bg-surface-elevated">
                <Icon className="h-5 w-5 text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="mt-5 font-display text-lg font-medium">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
