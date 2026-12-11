import { NextResponse, type NextRequest } from "next/server";
import { getStripe } from "@/lib/stripe/client";
import { createServiceClient } from "@/lib/supabase/server";
import type Stripe from "stripe";

/**
 * Stripe webhook. Uses stripe.webhooks.constructEvent on the raw body;
 * Next 16 / App Router gives us the raw body via req.text().
 */
export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Not configured" }, { status: 500 });

  const raw = await req.text();
  const sig = req.headers.get("stripe-signature") ?? "";
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(raw, sig, secret);
  } catch (err) {
    return NextResponse.json({ error: `Invalid signature: ${err instanceof Error ? err.message : String(err)}` }, { status: 400 });
  }

  const service = createServiceClient();
  await service.from("platform_audit_log").insert({
    action: `stripe.${event.type}`,
    entity_type: "webhook",
    entity_id: event.id,
    details: event.data.object as unknown as Record<string, unknown>,
  });

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object as Stripe.Checkout.Session;
      const orgId = s.metadata?.organization_id;
      if (!orgId) break;
      await service.from("subscriptions").update({
        status: "active",
        provider_subscription_id: typeof s.subscription === "string" ? s.subscription : s.subscription?.id,
        provider_customer_id: typeof s.customer === "string" ? s.customer : s.customer?.id,
      }).eq("organization_id", orgId);
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.created": {
      // Stripe moved period boundaries onto the first subscription item;
      // we read loosely to stay compatible with multiple API versions.
      const sub = event.data.object as Stripe.Subscription & Record<string, unknown>;
      const loose = sub as unknown as Record<string, number | undefined>;
      const item = (sub.items?.data?.[0] ?? {}) as unknown as Record<string, number | undefined>;
      const periodStart = loose.current_period_start ?? item.current_period_start;
      const periodEnd = loose.current_period_end ?? item.current_period_end;
      const status = mapStripeStatus(sub.status);
      await service.from("subscriptions").update({
        status,
        current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
        current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
        cancel_at: sub.cancel_at ? new Date(sub.cancel_at * 1000).toISOString() : null,
      }).eq("provider_subscription_id", sub.id);
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await service.from("subscriptions").update({
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
      }).eq("provider_subscription_id", sub.id);
      break;
    }
    case "invoice.paid":
    case "invoice.payment_failed": {
      const inv = event.data.object as Stripe.Invoice & Record<string, unknown>;
      const subRef = (inv as Record<string, unknown>).subscription
        ?? (inv as Record<string, unknown>).parent;
      const subId = typeof subRef === "string" ? subRef
        : (subRef as { id?: string })?.id;
      const metaOrg = ((inv as Record<string, unknown>).subscription_details as { metadata?: Record<string, string> } | undefined)?.metadata?.organization_id;
      const { data: sub } = subId
        ? await service.from("subscriptions").select("id, organization_id").eq("provider_subscription_id", subId).single()
        : { data: null };
      await service.from("invoices").insert({
        organization_id: metaOrg ?? sub?.organization_id,
        subscription_id: sub?.id,
        number: inv.number,
        amount: inv.amount_paid || inv.amount_due,
        currency: inv.currency?.toUpperCase() ?? "USD",
        status: event.type === "invoice.paid" ? "paid" : "failed",
        provider: "stripe",
        provider_invoice_id: inv.id,
        pdf_url: inv.hosted_invoice_url,
        issued_at: new Date((inv.created ?? Date.now() / 1000) * 1000).toISOString(),
        paid_at: event.type === "invoice.paid" ? new Date().toISOString() : null,
      });
      break;
    }
  }

  return NextResponse.json({ ok: true });
}

function mapStripeStatus(s: Stripe.Subscription.Status): string {
  switch (s) {
    case "active":
    case "trialing":
      return s;
    case "past_due":
    case "unpaid":
      return "past_due";
    case "canceled":
      return "cancelled";
    case "incomplete":
    case "incomplete_expired":
      return "incomplete";
    default:
      return "incomplete";
  }
}
