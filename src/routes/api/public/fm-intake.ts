// External Founding Members form (fm.gravitas.uno) POSTs applications here.
// Verifies HMAC signature, inserts row, generates PDF, syncs HubSpot (best-effort).
import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";

const payloadSchema = z.object({
  email: z.string().email().max(254),
  full_name: z.string().min(1).max(200),
  phone: z.string().max(50).optional().nullable(),
  country: z.string().max(120).optional().nullable(),
  investment_tier: z.string().max(120).optional().nullable(),
  raw: z.record(z.unknown()).optional(),
});

function verifySignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const sig = Buffer.from(signature.replace(/^sha256=/, ""));
  const exp = Buffer.from(expected);
  if (sig.length !== exp.length) return false;
  try { return timingSafeEqual(sig, exp); } catch { return false; }
}

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-FM-Signature",
};

export const Route = createFileRoute("/api/public/fm-intake")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: cors }),
      POST: async ({ request }) => {
        const secret = process.env.FM_FORM_WEBHOOK_SECRET;
        if (!secret) {
          return new Response(JSON.stringify({ error: "webhook_not_configured" }), {
            status: 500,
            headers: { "content-type": "application/json", ...cors },
          });
        }

        const raw = await request.text();
        const sig = request.headers.get("x-fm-signature");
        if (!verifySignature(raw, sig, secret)) {
          return new Response(JSON.stringify({ error: "invalid_signature" }), {
            status: 401,
            headers: { "content-type": "application/json", ...cors },
          });
        }

        let parsed: z.infer<typeof payloadSchema>;
        try {
          parsed = payloadSchema.parse(JSON.parse(raw));
        } catch (e) {
          return new Response(JSON.stringify({ error: "invalid_payload", detail: String(e) }), {
            status: 400, headers: { "content-type": "application/json", ...cors },
          });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { generateAndStoreApplicationPdf, syncApplicationToHubspot } = await import("@/lib/fm.server");

        const { data: inserted, error } = await supabaseAdmin
          .from("applications")
          .insert({
            email: parsed.email,
            full_name: parsed.full_name,
            phone: parsed.phone ?? null,
            country: parsed.country ?? null,
            investment_tier: parsed.investment_tier ?? null,
            raw_submission: (parsed.raw ?? {}) as never,
            status: "submitted",
          })
          .select("id, reference_number")
          .single();

        if (error || !inserted) {
          return new Response(JSON.stringify({ error: "db_error", detail: error?.message }), {
            status: 500, headers: { "content-type": "application/json", ...cors },
          });
        }

        await supabaseAdmin.from("application_events").insert({
          application_id: inserted.id,
          event_type: "submitted",
          payload: { source: "fm.gravitas.uno" },
        });

        // Generate PDF (blocking so /fm-success has it ready)
        try { await generateAndStoreApplicationPdf(inserted.id); } catch (e) { console.error("pdf", e); }
        // HubSpot in the background (fire-and-forget)
        syncApplicationToHubspot(inserted.id).catch(console.error);

        return new Response(JSON.stringify({
          ok: true,
          application_id: inserted.id,
          reference_number: inserted.reference_number,
          redirect_url: `https://partners.gravitas.uno/fm-success?id=${inserted.id}`,
        }), {
          status: 200,
          headers: { "content-type": "application/json", ...cors },
        });
      },
    },
  },
});
