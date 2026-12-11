import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { TRIAL_DAYS, type PlanCode } from "@/lib/plans";
import { sendEmail } from "@/lib/email/send";
import { welcomeOwner } from "@/lib/email/templates";
import { brand } from "@/lib/brand";

const schema = z.object({
  name: z.string().min(2).max(120),
  org_type: z.enum([
    "vc_fund", "family_office", "angel_group", "accelerator",
    "corporate_vc", "solo_gp", "other",
  ]),
  country: z.string().min(2).max(10),
  gstin: z.string().max(20).nullable().optional(),
  plan: z.enum(["starter", "growth", "professional"]).default("growth"),
});

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", details: parsed.error.flatten() }, { status: 400 });
  }
  const { name, org_type, country, gstin, plan: planCode } = parsed.data;

  const service = createServiceClient();

  // The flow:
  //   1. Make sure this user doesn't already own an org (idempotent retries).
  //   2. Insert organization.
  //   3. Insert owner membership with all permissions.
  //   4. Look up the plan row, insert a 14-day trial subscription.
  //   5. Set profile.default_organization_id.
  //   6. Fire welcome email (best-effort).
  // Every write uses the service role; auth has been verified above.

  const { data: existing } = await service
    .from("memberships")
    .select("organization_id")
    .eq("user_id", user.id)
    .eq("is_owner", true)
    .eq("status", "active")
    .limit(1);
  if (existing && existing.length > 0) {
    return NextResponse.json({ ok: true, organization_id: existing[0].organization_id });
  }

  const slug = await uniqueSlug(service, name);

  const { data: org, error: orgErr } = await service
    .from("organizations")
    .insert({ name, slug, org_type, country, gstin: gstin ?? null, status: "active" })
    .select("id")
    .single();
  if (orgErr || !org) {
    console.error("org insert failed", orgErr);
    return NextResponse.json({ error: "Could not create workspace" }, { status: 500 });
  }

  const ALL_PERMS = ["dashboard", "dealflow", "portfolio", "fund", "legal", "ai",
                     "analytics", "contacts", "emails", "integrations", "admin",
                     "settings", "audit_log"];
  const { error: memErr } = await service.from("memberships").insert({
    user_id: user.id,
    organization_id: org.id,
    role: "owner",
    permissions: ALL_PERMS,
    is_owner: true,
    status: "active",
    joined_at: new Date().toISOString(),
  });
  if (memErr) {
    console.error("membership insert failed", memErr);
    await service.from("organizations").delete().eq("id", org.id);
    return NextResponse.json({ error: "Could not create membership" }, { status: 500 });
  }

  const { data: plan } = await service.from("plans").select("id").eq("code", planCode).single();
  if (plan) {
    const now = new Date();
    const trialEnd = new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
    await service.from("subscriptions").insert({
      organization_id: org.id,
      plan_id: plan.id,
      status: "trialing",
      provider: "razorpay",
      currency: country === "IN" ? "INR" : "USD",
      billing_cycle: "monthly",
      seat_count: 1,
      trial_end: trialEnd.toISOString(),
      current_period_start: now.toISOString(),
      current_period_end: trialEnd.toISOString(),
    });
  }

  await service.from("profiles").update({ default_organization_id: org.id }).eq("id", user.id);

  await service.from("platform_audit_log").insert({
    actor_user_id: user.id,
    actor_email: user.email,
    organization_id: org.id,
    action: "org.created",
    entity_type: "organization",
    entity_id: org.id,
    details: { plan: planCode, org_type, country },
  });

  const welcome = welcomeOwner({ name: user.user_metadata?.full_name ?? user.email ?? "there", orgName: name });
  sendEmail({ to: user.email!, subject: welcome.subject, html: welcome.html }).catch((e) => console.error("welcome email failed", e));
  sendEmail({
    to: brand.salesEmail,
    subject: `New workspace: ${name} (${planCode})`,
    html: `<p><b>${name}</b> created by ${user.email}. Plan: ${planCode}. Country: ${country}.</p>`,
  }).catch(() => {});

  // Set the current-org cookie so the core app knows which tenant to open.
  const res = NextResponse.json({ ok: true, organization_id: org.id });
  res.cookies.set("dealstack_current_org", org.id, {
    domain: brand.authCookieDomain,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}

async function uniqueSlug(
  service: ReturnType<typeof createServiceClient>,
  name: string,
): Promise<string> {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "org";
  for (let i = 0; i < 8; i++) {
    const candidate = i === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 6)}`;
    const { data } = await service.from("organizations").select("id").eq("slug", candidate).limit(1);
    if (!data || data.length === 0) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}
