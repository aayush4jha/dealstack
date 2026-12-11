import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe/client";
import { PLANS, type PlanCode } from "@/lib/plans";
import { brand } from "@/lib/brand";

const schema = z.object({
  organization_id: z.string().uuid(),
  plan: z.enum(["starter", "growth", "professional"]),
  cycle: z.enum(["monthly", "annual"]),
});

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

  const planDef = PLANS.find((p) => p.code === planCode as PlanCode)!;
  const amount = cycle === "monthly" ? planDef.priceUsdMonth : planDef.priceUsdYear;
  if (amount === 0) return NextResponse.json({ error: "Enterprise is quote-only" }, { status: 400 });

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    customer_email: user.email ?? undefined,
    line_items: [{
      price_data: {
        currency: "usd",
        product_data: {
          name: `Dealstack ${planDef.name}`,
          description: planDef.tagline,
        },
        unit_amount: amount * 100,
        recurring: { interval: cycle === "monthly" ? "month" : "year" },
      },
      quantity: 1,
    }],
    metadata: { organization_id, plan_code: planCode, cycle },
    subscription_data: { metadata: { organization_id, plan_code: planCode, cycle } },
    success_url: `${brand.marketingUrl}/settings/billing?checkout=success`,
    cancel_url: `${brand.marketingUrl}/pricing?checkout=cancelled`,
  });

  const service = createServiceClient();
  const { data: planRow } = await service.from("plans").select("id").eq("code", planCode).single();
  if (planRow) {
    await service.from("subscriptions").update({
      plan_id: planRow.id,
      provider: "stripe",
      currency: "USD",
      billing_cycle: cycle,
      status: "incomplete",
    }).eq("organization_id", organization_id);
  }

  return NextResponse.json({ ok: true, url: session.url });
}
