import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// ---------- Public: fetch summary for /fm-success ----------
export const getApplicationSummary = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: app, error } = await supabaseAdmin
      .from("applications")
      .select("id, reference_number, email, full_name, status, pdf_path, created_at")
      .eq("id", data.id)
      .maybeSingle();
    if (error || !app) throw new Error("Application not found");

    let pdfUrl: string | null = null;
    if (app.pdf_path) {
      const { data: signed } = await supabaseAdmin.storage
        .from("application-packages")
        .createSignedUrl(app.pdf_path, 60 * 15);
      pdfUrl = signed?.signedUrl ?? null;
    }
    return {
      id: app.id,
      referenceNumber: app.reference_number,
      fullName: app.full_name,
      email: app.email,
      status: app.status,
      submittedAt: app.created_at,
      pdfUrl,
    };
  });

// ---------- Authenticated: current user + role ----------
export const getMyMembership = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [{ data: roles }, { data: app }] = await Promise.all([
      supabase.from("user_roles").select("role").eq("user_id", userId),
      supabase
        .from("applications")
        .select("id, reference_number, status, payment_status, paypal_payment_link, pdf_path, full_name, email")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);
    const roleSet = new Set((roles ?? []).map((r: { role: string }) => r.role));
    let pdfUrl: string | null = null;
    if (app?.pdf_path) {
      const { data: signed } = await supabase.storage
        .from("application-packages")
        .createSignedUrl(app.pdf_path, 60 * 15);
      pdfUrl = signed?.signedUrl ?? null;
    }
    return {
      userId,
      roles: Array.from(roleSet),
      isAdmin: roleSet.has("admin"),
      isFoundingMember: roleSet.has("founding_member"),
      isPendingMember: roleSet.has("pending_member"),
      application: app ? { ...app, pdfUrl } : null,
    };
  });

// ---------- Admin: list applications ----------
export const listApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ status: z.string().optional() }).parse(d ?? {}))
  .handler(async ({ context, data }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) throw new Error("Forbidden");
    let q = supabase
      .from("applications")
      .select("id, reference_number, full_name, email, status, payment_status, created_at, reviewed_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (data.status) q = q.eq("status", data.status as "submitted" | "under_review" | "approved" | "declined" | "revoked");
    const { data: rows, error } = await q;
    if (error) throw error;
    return rows ?? [];
  });

// ---------- Admin: application detail ----------
export const getApplicationDetail = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) throw new Error("Forbidden");
    const [{ data: app }, { data: events }] = await Promise.all([
      supabase.from("applications").select("*").eq("id", data.id).single(),
      supabase
        .from("application_events")
        .select("*")
        .eq("application_id", data.id)
        .order("created_at", { ascending: false }),
    ]);
    if (!app) throw new Error("Not found");
    let pdfUrl: string | null = null;
    if (app.pdf_path) {
      const { data: signed } = await supabase.storage
        .from("application-packages")
        .createSignedUrl(app.pdf_path, 60 * 15);
      pdfUrl = signed?.signedUrl ?? null;
    }
    return { application: app, events: events ?? [], pdfUrl };
  });

// ---------- Admin: approve / decline / revoke / grant dashboard ----------
async function assertAdmin(context: { supabase: { rpc: (n: string, p: unknown) => Promise<{ data: unknown }> }; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (!data) throw new Error("Forbidden");
}

export const approveApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), notes: z.string().max(2000).optional() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { syncApplicationToHubspot, createPaypalPaymentLink } = await import("./fm.server");

    const { data: app, error } = await supabaseAdmin
      .from("applications").select("*").eq("id", data.id).single();
    if (error || !app) throw new Error("Application not found");
    if (app.status === "approved") return { ok: true, alreadyApproved: true };

    // 1. Create or find user
    let userId = app.user_id;
    if (!userId) {
      // check existing
      const { data: existing } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
      const found = existing?.users?.find((u) => u.email?.toLowerCase() === app.email.toLowerCase());
      if (found) {
        userId = found.id;
      } else {
        const { data: created, error: cErr } = await supabaseAdmin.auth.admin.createUser({
          email: app.email,
          password: app.reference_number,
          email_confirm: true,
          user_metadata: { full_name: app.full_name, application_ref: app.reference_number },
        });
        if (cErr || !created?.user) throw new Error(cErr?.message ?? "Failed to create user");
        userId = created.user.id;
      }
      await supabaseAdmin.from("profiles").upsert({
        user_id: userId,
        email: app.email,
        full_name: app.full_name,
        phone: app.phone,
        country: app.country,
      });
    }

    // 2. Grant pending_member role
    await supabaseAdmin.from("user_roles").upsert({ user_id: userId, role: "pending_member" }, {
      onConflict: "user_id,role",
    });

    // 3. PayPal link (best-effort)
    const paypalUrl = await createPaypalPaymentLink(app as never);

    // 4. Persist
    await supabaseAdmin.from("applications").update({
      status: "approved",
      user_id: userId,
      reviewed_by: context.userId,
      reviewed_at: new Date().toISOString(),
      review_notes: data.notes ?? null,
    }).eq("id", data.id);

    await supabaseAdmin.from("application_events").insert({
      application_id: data.id,
      actor_user_id: context.userId,
      event_type: "approved",
      payload: { paypalUrl, notes: data.notes ?? null },
    });

    // 5. HubSpot sync
    await syncApplicationToHubspot(data.id);

    // TODO: send onboarding email via Lovable Emails (wired when email infra is enabled)
    return { ok: true, userId, paypalUrl };
  });

export const declineApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    id: z.string().uuid(),
    reason: z.string().min(3).max(2000),
  }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("applications").update({
      status: "declined",
      declined_reason: data.reason,
      reviewed_by: context.userId,
      reviewed_at: new Date().toISOString(),
    }).eq("id", data.id);
    await supabaseAdmin.from("application_events").insert({
      application_id: data.id,
      actor_user_id: context.userId,
      event_type: "declined",
      payload: { reason: data.reason },
    });
    return { ok: true };
  });

export const grantDashboardAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: app } = await supabaseAdmin
      .from("applications").select("user_id, payment_status").eq("id", data.id).single();
    if (!app?.user_id) throw new Error("Applicant has no user account");
    await supabaseAdmin.from("user_roles").upsert(
      { user_id: app.user_id, role: "founding_member" },
      { onConflict: "user_id,role" },
    );
    await supabaseAdmin.from("application_events").insert({
      application_id: data.id,
      actor_user_id: context.userId,
      event_type: "dashboard_access_granted",
      payload: { payment_status: app.payment_status },
    });
    return { ok: true };
  });

export const revokeAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), reason: z.string().max(2000).optional() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: app } = await supabaseAdmin
      .from("applications").select("user_id").eq("id", data.id).single();
    if (app?.user_id) {
      await supabaseAdmin.from("user_roles").delete()
        .eq("user_id", app.user_id)
        .in("role", ["founding_member", "pending_member"]);
    }
    await supabaseAdmin.from("applications").update({ status: "revoked" }).eq("id", data.id);
    await supabaseAdmin.from("application_events").insert({
      application_id: data.id,
      actor_user_id: context.userId,
      event_type: "revoked",
      payload: { reason: data.reason ?? null },
    });
    return { ok: true };
  });
