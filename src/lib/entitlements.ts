import { createServiceClient } from "@/lib/supabase/server";

export interface Entitlement {
  organization_id: string;
  subscription_id: string;
  status: "trialing" | "active" | "past_due" | "cancelled" | "incomplete" | "expired";
  currency: "INR" | "USD";
  billing_cycle: "monthly" | "annual";
  trial_end: string | null;
  current_period_end: string | null;
  plan_code: string;
  plan_name: string;
  max_seats: number;
  max_storage_mb: number;
  ai_credits_month: number;
  modules: string[] | null;
}

/**
 * Load the current effective entitlement for an organization.
 * Returns null if the org has no active subscription.
 *
 * This is the single source of truth every enforcement point in the app
 * (and eventually the dealflow-app) reads from. If a module isn't in
 * `modules`, treat the user as if they lack that permission regardless
 * of what their membership says.
 */
export async function getEntitlement(orgId: string): Promise<Entitlement | null> {
  const s = createServiceClient();
  const { data } = await s
    .from("entitlements")
    .select("*")
    .eq("organization_id", orgId)
    .single();
  return (data as Entitlement | null) ?? null;
}

export function hasModule(ent: Entitlement | null, m: string): boolean {
  if (!ent || !ent.modules) return false;
  return ent.modules.includes(m);
}

export function seatsAvailable(ent: Entitlement | null, currentSeats: number): number {
  if (!ent) return 0;
  if (ent.max_seats === 0) return Number.POSITIVE_INFINITY;
  return Math.max(0, ent.max_seats - currentSeats);
}

export function aiCreditsRemaining(ent: Entitlement | null, usedThisPeriod: number): number {
  if (!ent) return 0;
  if (ent.ai_credits_month === 0) return Number.POSITIVE_INFINITY;
  return Math.max(0, ent.ai_credits_month - usedThisPeriod);
}

export function trialDaysLeft(ent: Entitlement | null): number | null {
  if (!ent || ent.status !== "trialing" || !ent.trial_end) return null;
  const ms = new Date(ent.trial_end).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}
