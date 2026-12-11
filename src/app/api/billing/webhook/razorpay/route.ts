import { NextResponse, type NextRequest } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay/client";
import { createServiceClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import {
  subscriptionActivated, paymentFailed, invoicePaid, subscriptionCancelled,
} from "@/lib/email/templates";

async function emailOwner(
  service: ReturnType<typeof createServiceClient>,
  organizationId: string,
  mail: { subject: string; html: string; text: string },
) {
  const { data } = await service.from("memberships")
    .select("profiles ( email ), organizations ( name )")
    .eq("organization_id", organizationId).eq("is_owner", true).eq("status", "active")
    .limit(1).single();
  const email = (data?.profiles as unknown as { email?: string } | null)?.email;
  if (email) await sendEmail({ to: email, subject: mail.subject, html: mail.html, text: mail.text });
}

/**
 * Razorpay webhook receiver. Events we care about:
 *
 *   subscription.authenticated   → mandate set up; status 'active'
 *   subscription.activated       → first payment succeeded
 *   subscription.charged         → recurring payment; extends period
 *   subscription.completed       → term ended; status 'expired'
 *   subscription.halted          → mandate revoked; status 'past_due'
 *   subscription.cancelled       → cancelled; status 'cancelled'
 *   payment.failed               → latest payment attempt failed
 *
 * The raw body must be verified before any parse. Razorpay signs the
 * exact bytes; a JSON.parse() + JSON.stringify() round-trip changes them.
 */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  const ok = await verifyWebhookSignature(raw, sig).catch(() => false);
  if (!ok) return NextResponse.json({ error: "Invalid signature" }, { status: 400 });

  const event = JSON.parse(raw) as {
    event: string;
    payload: {
      subscription?: { entity: { id: string; status: string; current_start?: number; current_end?: number; notes?: Record<string, string> } };
      payment?: { entity: { id: string; amount: number; currency: string; status: string } };
    };
  };

  const service = createServiceClient();

  // Log every event to platform_audit_log so we can reconstruct history.
  await service.from("platform_audit_log").insert({
    action: `razorpay.${event.event}`,
    entity_type: "webhook",
    entity_id: event.payload.subscription?.entity.id ?? event.payload.payment?.entity.id ?? null,
    details: event.payload,
  });

  const sub = event.payload.subscription?.entity;
  if (sub) {
    const status = mapStatus(event.event, sub.status);
    const period_start = sub.current_start ? new Date(sub.current_start * 1000).toISOString() : null;
    const period_end = sub.current_end ? new Date(sub.current_end * 1000).toISOString() : null;

    const updates: Record<string, unknown> = { status };
    if (period_start) updates.current_period_start = period_start;
    if (period_end) updates.current_period_end = period_end;
    if (event.event === "subscription.cancelled") updates.cancelled_at = new Date().toISOString();

    const { data: subRow } = await service.from("subscriptions")
      .update(updates)
      .eq("provider_subscription_id", sub.id)
      .select("organization_id, plans ( name ), current_period_end")
      .single();

    if (subRow) {
      const orgId = subRow.organization_id;
      const { data: org } = await service.from("organizations").select("name").eq("id", orgId).single();
      const orgName = org?.name ?? "your workspace";
      const planName = (subRow.plans as unknown as { name?: string } | null)?.name ?? "";

      if (event.event === "subscription.activated") {
        const t = subscriptionActivated({ orgName, planName });
        await emailOwner(service, orgId, t);
      }
      if (event.event === "subscription.cancelled") {
        const t = subscriptionCancelled({ orgName, periodEnd: subRow.current_period_end });
        await emailOwner(service, orgId, t);
      }
      if (event.event === "subscription.halted") {
        const t = paymentFailed({ orgName });
        await emailOwner(service, orgId, t);
      }
    }
  }

  // Payment events → write an invoice row (best-effort).
  const pay = event.payload.payment?.entity;
  if (pay && (event.event === "subscription.charged" || event.event === "payment.captured")) {
    // Map payment → org via its subscription.
    const sid = sub?.id;
    if (sid) {
      const { data: s } = await service.from("subscriptions").select("id, organization_id").eq("provider_subscription_id", sid).single();
      if (s) {
        await service.from("invoices").insert({
          organization_id: s.organization_id,
          subscription_id: s.id,
          amount: pay.amount,
          currency: pay.currency,
          status: pay.status === "captured" ? "paid" : "pending",
          provider: "razorpay",
          provider_invoice_id: pay.id,
          paid_at: pay.status === "captured" ? new Date().toISOString() : null,
        });
        if (pay.status === "captured") {
          const { data: org } = await service.from("organizations").select("name").eq("id", s.organization_id).single();
          const t = invoicePaid({
            orgName: org?.name ?? "your workspace",
            amount: pay.amount / 100,
            currency: pay.currency,
            invoiceNumber: null,
            pdfUrl: null,
          });
          await emailOwner(service, s.organization_id, t);
        }
      }
    }
  }

  return NextResponse.json({ ok: true });
}

function mapStatus(event: string, raw: string): string {
  switch (event) {
    case "subscription.authenticated":
    case "subscription.activated":
    case "subscription.charged":
      return "active";
    case "subscription.cancelled":
      return "cancelled";
    case "subscription.halted":
    case "subscription.paused":
      return "past_due";
    case "subscription.completed":
      return "expired";
    default:
      return raw === "created" ? "incomplete" : raw;
  }
}
