// One-shot admin bootstrap. Guarded by ADMIN_BOOTSTRAP_TOKEN header.
// Creates admin@gravitas.uno if missing, grants admin role.
import { createFileRoute } from "@tanstack/react-router";

const ADMIN_EMAIL = "admin@gravitas.uno";
const ADMIN_PASSWORD = "Panerai7$";

export const Route = createFileRoute("/api/public/bootstrap-admin")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const expected = process.env.ADMIN_BOOTSTRAP_TOKEN;
        const token = request.headers.get("x-bootstrap-token");
        if (!expected || !token || token !== expected) {
          return new Response("forbidden", { status: 403 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: existing } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
        let user = existing?.users?.find((u) => u.email?.toLowerCase() === ADMIN_EMAIL);
        if (!user) {
          const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
            email_confirm: true,
            user_metadata: { full_name: "Gravitas Admin" },
          });
          if (error || !created?.user) {
            return new Response(JSON.stringify({ error: error?.message }), { status: 500 });
          }
          user = created.user;
        }
        await supabaseAdmin.from("user_roles").upsert(
          { user_id: user.id, role: "admin" },
          { onConflict: "user_id,role" },
        );
        await supabaseAdmin.from("profiles").upsert({
          user_id: user.id, email: ADMIN_EMAIL, full_name: "Gravitas Admin",
        });
        return Response.json({ ok: true, admin_user_id: user.id, email: ADMIN_EMAIL });
      },
    },
  },
});
