// PayPal payment webhook — verifies signature via PayPal API, updates payment_status.
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/paypal-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const clientId = process.env.PAYPAL_CLIENT_ID;
        const secret = process.env.PAYPAL_SECRET;
        const webhookId = process.env.PAYPAL_WEBHOOK_ID;
        if (!clientId || !secret || !webhookId) {
          return new Response("paypal_not_configured", { status: 500 });
        }
        const env = process.env.PAYPAL_ENV === "live" ? "live" : "sandbox";
        const base = env === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

        const raw = await request.text();
        const hdr = (k: string) => request.headers.get(k) ?? "";

        // OAuth token
        const authRes = await fetch(`${base}/v1/oauth2/token`, {
          method: "POST",
          headers: {
            Authorization: `Basic ${btoa(`${clientId}:${secret}`)}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: "grant_type=client_credentials",
        });
        const token = (await authRes.json() as { access_token?: string }).access_token;
        if (!token) return new Response("auth_failed", { status: 500 });

        // Verify signature
        const verifyRes = await fetch(`${base}/v1/notifications/verify-webhook-signature`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            auth_algo: hdr("paypal-auth-algo"),
            cert_url: hdr("paypal-cert-url"),
            transmission_id: hdr("paypal-transmission-id"),
            transmission_sig: hdr("paypal-transmission-sig"),
            transmission_time: hdr("paypal-transmission-time"),
            webhook_id: webhookId,
            webhook_event: JSON.parse(raw),
          }),
        });
        const verify = await verifyRes.json() as { verification_status?: string };
        if (verify.verification_status !== "SUCCESS") {
          return new Response("invalid_signature", { status: 401 });
        }

        const event = JSON.parse(raw) as {
          event_type?: string;
          resource?: { supplementary_data?: { related_ids?: { order_id?: string } }; id?: string; purchase_units?: Array<{ reference_id?: string }> };
        };
        const orderId = event.resource?.supplementary_data?.related_ids?.order_id ?? event.resource?.id;
        const refId = event.resource?.purchase_units?.[0]?.reference_id;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const query = supabaseAdmin.from("applications").select("id").limit(1);
        const { data: rows } = orderId
          ? await query.eq("paypal_order_id", orderId)
          : refId
            ? await query.eq("reference_number", refId)
            : { data: [] };
        const appId = rows?.[0]?.id;
        if (!appId) return new Response("ok", { status: 200 });

        const paid = event.event_type?.includes("COMPLETED") || event.event_type?.includes("APPROVED");
        const failed = event.event_type?.includes("DENIED") || event.event_type?.includes("FAILED");

        await supabaseAdmin.from("applications").update({
          payment_status: paid ? "paid" : failed ? "failed" : "pending",
          paid_at: paid ? new Date().toISOString() : null,
        }).eq("id", appId);
        await supabaseAdmin.from("application_events").insert({
          application_id: appId,
          event_type: `paypal_${event.event_type ?? "event"}`,
          payload: event as never,
        });
        return new Response("ok", { status: 200 });
      },
    },
  },
});
