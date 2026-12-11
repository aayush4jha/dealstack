import type { Metadata } from "next";
import { createServiceClient } from "@/lib/supabase/server";
import PlansEditor from "./PlansEditor";

export const metadata: Metadata = { title: "Plans — Admin" };

export default async function PlansPage() {
  const s = createServiceClient();
  const { data: plans } = await s.from("plans")
    .select("id, code, name, tagline, price_inr_month, price_inr_year, price_usd_month, price_usd_year, max_seats, max_storage_mb, ai_credits_month, is_public, sort_order")
    .order("sort_order", { ascending: true });
  return (
    <>
      <header>
        <h1 className="display">Plans</h1>
        <p>Pricing is editable here. A change applies to new signups and upgrades; existing subscriptions keep the price they signed up at until their renewal.</p>
      </header>
      <PlansEditor plans={plans ?? []} />
    </>
  );
}
