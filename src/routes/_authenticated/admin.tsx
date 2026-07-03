import { createFileRoute } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import logoWhite from "@/assets/gravitas-logo-white.svg";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Gravitas" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-6 lg:px-10">
          <img src={logoWhite} alt="Gravitas" className="h-7" />
          <span className="ml-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-destructive-foreground/80">
            Admin Control Centre
          </span>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-6 py-20 text-center lg:px-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-destructive/40 bg-destructive/10">
          <ShieldAlert className="h-6 w-6 text-destructive-foreground" strokeWidth={1.5} />
        </div>
        <h1 className="mt-6 font-display text-3xl font-light md:text-5xl">
          Administrator access required
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Application review, document release, announcements and audit tooling will
          appear here once your administrator role is granted. All destructive actions
          require explicit confirmation and are recorded in the immutable audit trail.
        </p>
      </div>
    </div>
  );
}
