import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  ShieldAlert, CheckCircle2, XCircle, KeyRound, Ban, Loader2, FileText, Search, LogOut, Clock,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import logoWhite from "@/assets/gravitas-logo-white.svg";
import {
  listApplications, getApplicationDetail, getMyMembership,
  approveApplication, declineApplication, grantDashboardAccess, revokeAccess,
} from "@/lib/fm.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Control Centre — Gravitas" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const STATUS_TABS = ["all", "submitted", "under_review", "approved", "declined", "revoked"] as const;

function AdminPage() {
  const navigate = useNavigate();
  const membershipFn = useServerFn(getMyMembership);
  const membership = useQuery({ queryKey: ["me-admin"], queryFn: () => membershipFn() });

  if (membership.isLoading) return <FullPageLoading />;
  if (!membership.data?.isAdmin) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <AdminHeader />
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-destructive/40 bg-destructive/10">
            <ShieldAlert className="h-6 w-6 text-destructive-foreground" strokeWidth={1.5} />
          </div>
          <h1 className="mt-6 font-display text-3xl font-light md:text-4xl">Administrator access required</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            Your account does not hold the administrator role. Contact partnerships@gravitas.uno if this is unexpected.
          </p>
          <button onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/auth", replace: true }); }}
            className="mt-8 inline-flex items-center gap-2 rounded-md border border-border-strong px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em]">
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </div>
    );
  }

  return <AdminConsole />;
}

function AdminConsole() {
  const [status, setStatus] = useState<(typeof STATUS_TABS)[number]>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const listFn = useServerFn(listApplications);
  const list = useQuery({
    queryKey: ["applications", status],
    queryFn: () => listFn({ data: status === "all" ? {} : { status } }),
  });

  const filtered = (list.data ?? []).filter((a) => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return a.reference_number.toLowerCase().includes(s)
      || a.email.toLowerCase().includes(s)
      || a.full_name.toLowerCase().includes(s);
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AdminHeader />
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary/90">Applications Queue</p>
            <h1 className="mt-2 font-display text-3xl font-light md:text-4xl">Governance & Review</h1>
          </div>
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference, email or name…"
              className="w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 py-2.5 text-sm outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {STATUS_TABS.map((s) => (
            <button key={s} onClick={() => setStatus(s)}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition ${
                status === s ? "border-primary/60 bg-primary/10 text-primary" : "border-border-strong text-muted-foreground hover:text-foreground"
              }`}>
              {s.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-border bg-card-gradient shadow-card">
          {list.isLoading ? (
            <div className="flex items-center gap-2 p-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading…
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-sm text-muted-foreground">No applications match your filters.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-border/60 text-left text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Applicant</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3">Submitted</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} className="border-b border-border/40 last:border-0 hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-mono text-xs text-primary">{row.reference_number}</td>
                    <td className="px-5 py-3">
                      <div className="font-medium">{row.full_name}</div>
                      <div className="text-xs text-muted-foreground">{row.email}</div>
                    </td>
                    <td className="px-5 py-3"><StatusPill status={row.status} /></td>
                    <td className="px-5 py-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">{row.payment_status}</td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {new Date(row.created_at).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => setSelectedId(row.id)}
                        className="text-xs font-semibold uppercase tracking-[0.2em] text-primary hover:underline">
                        Review →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selectedId && <ApplicationDrawer id={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}

function ApplicationDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const qc = useQueryClient();
  const detailFn = useServerFn(getApplicationDetail);
  const approveFn = useServerFn(approveApplication);
  const declineFn = useServerFn(declineApplication);
  const grantFn = useServerFn(grantDashboardAccess);
  const revokeFn = useServerFn(revokeAccess);

  const detail = useQuery({ queryKey: ["application", id], queryFn: () => detailFn({ data: { id } }) });
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");

  const invalidate = () => { qc.invalidateQueries({ queryKey: ["applications"] }); qc.invalidateQueries({ queryKey: ["application", id] }); };

  const approve = useMutation({ mutationFn: () => approveFn({ data: { id, notes: notes || undefined } }), onSuccess: invalidate });
  const decline = useMutation({ mutationFn: () => declineFn({ data: { id, reason } }), onSuccess: invalidate });
  const grant = useMutation({ mutationFn: () => grantFn({ data: { id } }), onSuccess: invalidate });
  const revoke = useMutation({ mutationFn: () => revokeFn({ data: { id, reason: reason || undefined } }), onSuccess: invalidate });

  const app = detail.data?.application;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-background/60 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-2xl overflow-y-auto border-l border-border bg-background p-8 shadow-elegant">
        <button onClick={onClose} className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground hover:text-primary">← Close</button>

        {detail.isLoading || !app ? (
          <div className="mt-10 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</div>
        ) : (
          <>
            <div className="mt-6">
              <p className="font-mono text-xs text-primary">{app.reference_number}</p>
              <h2 className="mt-2 font-display text-2xl font-light">{app.full_name}</h2>
              <p className="text-sm text-muted-foreground">{app.email}{app.phone ? ` · ${app.phone}` : ""}{app.country ? ` · ${app.country}` : ""}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <StatusPill status={app.status} />
                <span className="rounded-full border border-border-strong px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Payment: {app.payment_status}
                </span>
              </div>
            </div>

            {detail.data?.pdfUrl && (
              <a href={detail.data.pdfUrl} target="_blank" rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-md border border-border-strong bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] hover:border-primary/40 hover:text-primary">
                <FileText className="h-3.5 w-3.5" /> Application Package PDF
              </a>
            )}

            {app.investment_tier && (
              <div className="mt-6 rounded-lg border border-border-strong bg-surface p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Investment tier</p>
                <p className="mt-1 text-sm">{app.investment_tier}</p>
              </div>
            )}

            <details className="mt-4 rounded-lg border border-border-strong bg-surface p-4">
              <summary className="cursor-pointer text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Raw submission</summary>
              <pre className="mt-3 overflow-x-auto text-xs">{JSON.stringify(app.raw_submission, null, 2)}</pre>
            </details>

            {/* Actions */}
            <div className="mt-8 space-y-4">
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Approval notes (optional)</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
                  className="w-full rounded-md border border-border-strong bg-surface p-3 text-sm outline-none focus:border-primary/60" />
              </div>
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Decline / revoke reason</label>
                <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2}
                  className="w-full rounded-md border border-border-strong bg-surface p-3 text-sm outline-none focus:border-primary/60" />
              </div>

              <div className="flex flex-wrap gap-2">
                <ActionBtn onClick={() => approve.mutate()} loading={approve.isPending} icon={<CheckCircle2 className="h-4 w-4" />}
                  disabled={app.status === "approved"}>Approve</ActionBtn>
                <ActionBtn onClick={() => decline.mutate()} loading={decline.isPending} icon={<XCircle className="h-4 w-4" />}
                  disabled={!reason.trim() || app.status === "declined"} variant="destructive">Decline</ActionBtn>
                <ActionBtn onClick={() => grant.mutate()} loading={grant.isPending} icon={<KeyRound className="h-4 w-4" />}
                  disabled={app.status !== "approved"} variant="gold">Grant dashboard access</ActionBtn>
                <ActionBtn onClick={() => revoke.mutate()} loading={revoke.isPending} icon={<Ban className="h-4 w-4" />}
                  variant="destructive">Revoke access</ActionBtn>
              </div>

              {(approve.data as { paypalUrl?: string })?.paypalUrl && (
                <p className="text-xs text-muted-foreground">PayPal link: <a className="text-primary underline" href={(approve.data as {paypalUrl:string}).paypalUrl} target="_blank" rel="noopener noreferrer">open</a></p>
              )}
            </div>

            {/* Audit log */}
            <div className="mt-10">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Audit trail</p>
              <ol className="mt-4 space-y-3">
                {(detail.data?.events ?? []).map((e) => (
                  <li key={e.id} className="flex gap-3 rounded-md border border-border/60 bg-surface/50 p-3">
                    <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold">{e.event_type}</p>
                      <p className="text-[11px] text-muted-foreground">{new Date(e.created_at).toLocaleString()}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ActionBtn({ children, onClick, icon, disabled, loading, variant = "primary" }: {
  children: React.ReactNode; onClick: () => void; icon: React.ReactNode;
  disabled?: boolean; loading?: boolean; variant?: "primary" | "destructive" | "gold";
}) {
  const cls = variant === "destructive"
    ? "border-destructive/40 bg-destructive/10 text-destructive-foreground hover:bg-destructive/20"
    : variant === "gold"
      ? "border-gold/40 bg-gold/10 text-gold hover:bg-gold/20"
      : "border-primary/40 bg-primary/10 text-primary hover:bg-primary/20";
  return (
    <button onClick={onClick} disabled={disabled || loading}
      className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition disabled:cursor-not-allowed disabled:opacity-40 ${cls}`}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    submitted: "border-primary/40 bg-primary/10 text-primary",
    under_review: "border-gold/40 bg-gold/10 text-gold",
    approved: "border-primary/50 bg-primary/20 text-primary",
    declined: "border-destructive/40 bg-destructive/10 text-destructive-foreground",
    revoked: "border-muted bg-muted/20 text-muted-foreground",
  };
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${map[status] ?? "border-border-strong text-muted-foreground"}`}>
      {status.replace("_", " ")}
    </span>
  );
}

function AdminHeader() {
  return (
    <header className="border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-10">
        <div className="flex items-center gap-3">
          <img src={logoWhite} alt="Gravitas" className="h-7" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-destructive-foreground/80">
            Admin Control Centre
          </span>
        </div>
      </div>
    </header>
  );
}

function FullPageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  );
}
