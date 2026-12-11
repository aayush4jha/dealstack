import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getRazorpay } from "@/lib/razorpay/client";
import { PLANS, type PlanCode } from "@/lib/plans";

const schema = z.object({
  organization_id: z.string().uuid(),
  plan: z.enum(["starter", "growth", "professional"]),
  cycle: z.enum(["monthly", "annual"]),
});

/**
 * Starts a Razorpay subscription for the caller's organization.
 * The caller must own the org.
 *
 * Returns the Razorpay subscription id; the frontend uses it with the
 * Razorpay Checkout.js widget to collect the first payment / mandate.
 */
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { organization_id, plan: planCode, cycle } = parsed.data;

  const { data: me } = await supabase
    .from("memberships").select("is_owner")
    .eq("organization_id", organization_id).eq("user_id", user.id).eq("status", "active").single();
  if (!me?.is_owner) return NextResponse.json({ error: "Only owners can start a subscription" }, { status: 403 });

  const service = createServiceClient();
  const { data: planRow } = await service.from("plans").select("id, code, price_inr_month, price_inr_year").eq("code", planCode).single();
  if (!planRow) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  const planDef = PLANS.find((p) => p.code === planCode as PlanCode)!;

  const razorpay = getRazorpay();

  // Create a Razorpay Plan if not cached. The account dashboard usually
  // pre-creates these; we look up by notes.code to stay idempotent.
  const planFetch = await razorpay.plans.all({ count: 100 });
  const existing = (planFetch.items as Array<{ id: string; notes: Record<string, string> }>).find(
    (p) => p.notes?.code === `${planCode}_${cycle}`,
  );
  let razorpayPlanId = existing?.id;
  if (!razorpayPlanId) {
    const amount = cycle === "monthly" ? planDef.priceInrMonth : planDef.priceInrYear;
    const created = await razorpay.plans.create({
      period: cycle === "monthly" ? "monthly" : "yearly",
      interval: 1,
      item: {
        name: `Dealstack ${planDef.name} (${cycle})`,
        amount: amount * 100,          // paise
        currency: "INR",
        description: planDef.tagline,
      },
      notes: { code: `${planCode}_${cycle}` },
    });
    razorpayPlanId = created.id;
  }

  // Total count 60 = 5 years of monthly, or 5 years of annual. Plenty.
  const sub = await razorpay.subscriptions.create({
    plan_id: razorpayPlanId!,
    total_count: 60,
    quantity: 1,
    customer_notify: 1,
    notes: {
      organization_id,
      plan_code: planCode,
      cycle,
      user_id: user.id,
    },
  });

  // Update our subscriptions row to record provider ids. We do not mark
  // active yet — the webhook flips the state when the mandate is captured.
  await service.from("subscriptions")
    .update({
      plan_id: planRow.id,
      provider: "razorpay",
      provider_subscription_id: sub.id,
      currency: "INR",
      billing_cycle: cycle,
      status: "incomplete",
    })
    .eq("organization_id", organization_id);

  return NextResponse.json({
    ok: true,
    subscription_id: sub.id,
    razorpay_key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  });
}
