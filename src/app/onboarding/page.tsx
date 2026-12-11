import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/server";
import OnboardingClient from "./OnboardingClient";
import { PLANS, DEFAULT_TRIAL_PLAN, type PlanCode } from "@/lib/plans";

export const metadata: Metadata = { title: "Set up your workspace" };
export const dynamic = "force-dynamic";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const sp = await searchParams;
  const requestedPlan = (sp.plan as PlanCode) ?? DEFAULT_TRIAL_PLAN;
  const plan = PLANS.find((p) => p.code === requestedPlan && p.public && p.code !== "enterprise") ?? PLANS.find((p) => p.code === DEFAULT_TRIAL_PLAN)!;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/signup?plan=${plan.code}`);

  // If the user already owns an org, skip onboarding.
  const service = createServiceClient();
  const { data: existing } = await service
    .from("memberships")
    .select("organization_id, is_owner")
    .eq("user_id", user.id)
    .eq("status", "active")
    .limit(1);
  if (existing && existing.length > 0) {
    redirect("/post-signup");
  }

  return (
    <OnboardingClient
      userEmail={user.email ?? ""}
      userName={user.user_metadata?.full_name ?? user.user_metadata?.name ?? ""}
      planCode={plan.code}
      planName={plan.name}
    />
  );
}
