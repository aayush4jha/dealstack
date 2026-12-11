import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getEntitlement, trialDaysLeft } from "@/lib/entitlements";
import { PLANS, formatInr, formatUsd, type PlanCode } from "@/lib/plans";
import BillingClient from "./BillingClient";

export const metadata: Metadata = { title: "Billing" };
export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const service = createServiceClient();

  // Figure out the active org (cookie, then default).
  const cookieStore = await cookies();
  let orgId = cookieStore.get("dealstack_current_org")?.value;
  if (!orgId) {
    const { data: p } = await service.from("profiles").select("default_organization_id").eq("id", user.id).single();
    orgId = p?.default_organization_id ?? undefined;
  }
  if (!orgId) redirect("/onboarding");

  const { data: me } = await service.from("memberships")
    .select("is_owner")
    .eq("organization_id", orgId).eq("user_id", user.id).eq("status", "active").single();
  if (!me?.is_owner) redirect("/post-signup");

  const ent = await getEntitlement(orgId);
  const { data: org } = await service.from("organizations").select("name, country").eq("id", orgId).single();
  const { data: invoices } = await service.from("invoices")
    .select("number, amount, currency, status, issued_at, pdf_url, provider")
    .eq("organization_id", orgId)
    .order("issued_at", { ascending: false })
    .limit(20);

  const trialDays = trialDaysLeft(ent);
  const isIndia = (org?.country ?? "IN") === "IN";

  return (
    <BillingClient
      orgId={orgId}
      orgName={org?.name ?? "Your workspace"}
      ent={ent}
      plans={PLANS.filter((p) => p.public && p.code !== "enterprise") as Array<(typeof PLANS)[number]>}
      invoices={invoices ?? []}
      trialDays={trialDays}
      isIndia={isIndia}
      formatMoney={(amount: number, cur: "INR" | "USD") => cur === "INR" ? formatInr(amount) : formatUsd(amount)}
      publishableKeys={{
        razorpay: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "",
        stripe: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "",
      }}
    />
  );
}

// Expose PlanCode to the client component without importing server stuff.
export type { PlanCode };
