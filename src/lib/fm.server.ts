// Server-only helpers for Founding Members. Never import from client-reachable modules
// at module scope — only from other .server.ts files, or via `await import()` inside handlers.
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BRAND_GREEN = rgb(0.20, 0.62, 0.42);
const CHARCOAL = rgb(0.06, 0.09, 0.16);
const GREY = rgb(0.45, 0.48, 0.55);

export interface ApplicationRow {
  id: string;
  reference_number: string;
  email: string;
  full_name: string;
  phone: string | null;
  country: string | null;
  investment_tier: string | null;
  raw_submission: Record<string, unknown>;
  status: string;
  payment_status: string;
  created_at: string;
}

export async function buildApplicationPackagePdf(app: ApplicationRow): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const page = pdf.addPage([595, 842]); // A4
  const { width, height } = page.getSize();
  const margin = 50;

  // Header bar
  page.drawRectangle({ x: 0, y: height - 90, width, height: 90, color: CHARCOAL });
  page.drawText("GRAVITAS", { x: margin, y: height - 45, size: 22, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Founding Members Programme", {
    x: margin, y: height - 68, size: 10, font, color: rgb(0.75, 0.85, 0.78),
  });
  page.drawText("APPLICATION PACKAGE", {
    x: width - margin - 155, y: height - 45, size: 11, font: fontBold, color: BRAND_GREEN,
  });

  let y = height - 130;
  const line = (txt: string, opts?: { size?: number; bold?: boolean; color?: ReturnType<typeof rgb> }) => {
    page.drawText(txt, {
      x: margin,
      y,
      size: opts?.size ?? 10,
      font: opts?.bold ? fontBold : font,
      color: opts?.color ?? CHARCOAL,
    });
    y -= (opts?.size ?? 10) + 6;
  };
  const gap = (n = 8) => { y -= n; };

  line("APPLICATION REFERENCE", { size: 8, bold: true, color: GREY });
  line(app.reference_number, { size: 18, bold: true, color: BRAND_GREEN });
  gap(10);

  line("APPLICANT", { size: 8, bold: true, color: GREY });
  line(app.full_name, { size: 14, bold: true });
  line(app.email);
  if (app.phone) line(app.phone);
  if (app.country) line(app.country);
  if (app.investment_tier) line(`Tier: ${app.investment_tier}`);
  gap();

  line("SUBMITTED", { size: 8, bold: true, color: GREY });
  line(new Date(app.created_at).toUTCString());
  gap(14);

  // Divider
  page.drawLine({
    start: { x: margin, y }, end: { x: width - margin, y },
    thickness: 0.5, color: rgb(0.85, 0.86, 0.88),
  });
  gap(14);

  line("MANUAL REVIEW & ONBOARDING", { size: 8, bold: true, color: GREY });
  line("Your application will be reviewed manually by the Gravitas partnerships team,", { size: 10 });
  line("typically within three business days. On approval you will receive an onboarding", { size: 10 });
  line("email containing your dashboard invitation and a secure PayPal payment link.", { size: 10 });
  line("Retain your application reference number for all future correspondence.", { size: 10 });
  gap(10);

  line("PROVISIONAL PARTNER LOGIN", { size: 8, bold: true, color: GREY });
  line(`Email:    ${app.email}`, { size: 11, bold: true });
  line(`Password: ${app.reference_number}`, { size: 11, bold: true });
  line("Access is unlocked only after manual approval. Change your password after first sign-in.", {
    size: 9, color: GREY,
  });
  gap(14);

  line("DOCUMENT INTEGRITY", { size: 8, bold: true, color: GREY });
  line(`Document ID: ${app.id}`, { size: 9, color: GREY });
  line(`Generated:   ${new Date().toISOString()}`, { size: 9, color: GREY });

  // Footer
  page.drawRectangle({ x: 0, y: 0, width, height: 44, color: CHARCOAL });
  page.drawText("Gravitas Industries  ·  partners.gravitas.uno  ·  Confidential", {
    x: margin, y: 18, size: 8, font, color: rgb(0.7, 0.75, 0.72),
  });

  return await pdf.save();
}

export async function generateAndStoreApplicationPdf(applicationId: string): Promise<string> {
  const { data: app, error } = await supabaseAdmin
    .from("applications")
    .select("*")
    .eq("id", applicationId)
    .single<ApplicationRow>();
  if (error || !app) throw new Error(`Application ${applicationId} not found`);

  const bytes = await buildApplicationPackagePdf(app);
  const path = `${app.reference_number}.pdf`;

  const { error: upErr } = await supabaseAdmin.storage
    .from("application-packages")
    .upload(path, bytes, { contentType: "application/pdf", upsert: true });
  if (upErr) throw upErr;

  await supabaseAdmin
    .from("applications")
    .update({ pdf_path: path, pdf_generated_at: new Date().toISOString() })
    .eq("id", applicationId);

  await supabaseAdmin.from("application_events").insert({
    application_id: applicationId,
    event_type: "pdf_generated",
    payload: { path },
  });

  return path;
}

export async function createSignedPdfUrl(path: string, ttlSeconds = 60 * 15): Promise<string | null> {
  const { data, error } = await supabaseAdmin.storage
    .from("application-packages")
    .createSignedUrl(path, ttlSeconds);
  if (error || !data) return null;
  return data.signedUrl;
}

// HubSpot workspace connector — best-effort, non-blocking.
export async function syncApplicationToHubspot(applicationId: string): Promise<void> {
  const hsKey = process.env.HUBSPOT_API_KEY;
  const lovableKey = process.env.LOVABLE_API_KEY;
  if (!hsKey || !lovableKey) return;

  const { data: app } = await supabaseAdmin
    .from("applications")
    .select("*")
    .eq("id", applicationId)
    .single<ApplicationRow>();
  if (!app) return;

  const [firstname, ...rest] = (app.full_name ?? "").split(" ");
  const lastname = rest.join(" ");

  try {
    const res = await fetch(
      "https://connector-gateway.lovable.dev/hubspot/crm/v3/objects/contacts",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${lovableKey}`,
          "X-Connection-Api-Key": hsKey,
        },
        body: JSON.stringify({
          properties: {
            email: app.email,
            firstname: firstname || app.full_name,
            lastname,
            phone: app.phone ?? "",
            gravitas_application_ref: app.reference_number,
          },
        }),
      },
    );
    const body = await res.json().catch(() => ({}));
    const contactId = (body as { id?: string })?.id;
    await supabaseAdmin.from("application_events").insert({
      application_id: applicationId,
      event_type: res.ok ? "hubspot_synced" : "hubspot_sync_failed",
      payload: { status: res.status, contactId, body },
    });
    if (res.ok && contactId) {
      await supabaseAdmin
        .from("applications")
        .update({ hubspot_contact_id: contactId, hubspot_synced_at: new Date().toISOString() })
        .eq("id", applicationId);
    }
  } catch (err) {
    await supabaseAdmin.from("application_events").insert({
      application_id: applicationId,
      event_type: "hubspot_sync_error",
      payload: { error: err instanceof Error ? err.message : String(err) },
    });
  }
}

// PayPal payment link — best-effort. Returns null if secrets not configured.
export async function createPaypalPaymentLink(app: ApplicationRow, amountUsd = 5000): Promise<string | null> {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_SECRET;
  const env = process.env.PAYPAL_ENV === "live" ? "live" : "sandbox";
  const base = env === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
  if (!clientId || !secret) return null;
  try {
    const authRes = await fetch(`${base}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${btoa(`${clientId}:${secret}`)}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });
    const auth = await authRes.json();
    const token = (auth as { access_token?: string }).access_token;
    if (!token) return null;

    const orderRes = await fetch(`${base}/v2/checkout/orders`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [{
          reference_id: app.reference_number,
          description: `Gravitas Founding Members — ${app.reference_number}`,
          amount: { currency_code: "USD", value: amountUsd.toFixed(2) },
        }],
        application_context: {
          brand_name: "Gravitas Partners",
          user_action: "PAY_NOW",
          return_url: "https://partners.gravitas.uno/dashboard?paid=1",
          cancel_url: "https://partners.gravitas.uno/dashboard?paid=0",
        },
      }),
    });
    const order = await orderRes.json() as { id?: string; links?: Array<{ rel: string; href: string }> };
    const approve = order.links?.find((l) => l.rel === "approve")?.href ?? null;
    if (approve && order.id) {
      await supabaseAdmin.from("applications").update({
        paypal_order_id: order.id,
        paypal_payment_link: approve,
        payment_status: "pending",
      }).eq("id", app.id);
    }
    return approve;
  } catch {
    return null;
  }
}
