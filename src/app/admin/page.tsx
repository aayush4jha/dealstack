import type { Metadata } from "next";
import { createServiceClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Overview — Admin" };

export default async function AdminOverview() {
  const s = createServiceClient();
  const [orgs, subs, demos, tickets, revenueMtd] = await Promise.all([
    s.from("organizations").select("id, status, created_at", { count: "exact", head: false }),
    s.from("subscriptions").select("id, status, currency, plan_id, plans ( price_inr_month, price_usd_month )"),
    s.from("demo_requests").select("id, status, created_at"),
    s.from("support_tickets").select("id, status"),
    s.from("invoices").select("amount, currency, paid_at").gte("paid_at", new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
  ]);

  const activeOrgs = (orgs.data ?? []).filter((o) => o.status === "active").length;
  const trialing = (subs.data ?? []).filter((s) => s.status === "trialing").length;
  const activeSubs = (subs.data ?? []).filter((s) => s.status === "active").length;
  const newDemos = (demos.data ?? []).filter((d) => d.status === "new").length;
  const openTickets = (tickets.data ?? []).filter((t) => t.status === "open").length;

  const mrrInr = (subs.data ?? [])
    .filter((s) => s.status === "active" && s.currency === "INR")
    .reduce((acc: number, s) => {
      const plans = s.plans as unknown as { price_inr_month: number } | null;
      return acc + (plans?.price_inr_month ?? 0);
    }, 0);
  const mrrUsd = (subs.data ?? [])
    .filter((s) => s.status === "active" && s.currency === "USD")
    .reduce((acc: number, s) => {
      const plans = s.plans as unknown as { price_usd_month: number } | null;
      return acc + (plans?.price_usd_month ?? 0);
    }, 0);
  const arrInr = mrrInr * 12;

  const paidMtdInr = (revenueMtd.data ?? [])
    .filter((i) => i.currency === "INR").reduce((a, i) => a + (i.amount ?? 0), 0) / 100;
  const paidMtdUsd = (revenueMtd.data ?? [])
    .filter((i) => i.currency === "USD").reduce((a, i) => a + (i.amount ?? 0), 0) / 100;

  return (
    <>
      <header>
        <h1 className="display">Overview</h1>
        <p>Platform snapshot. Live, read-only.</p>
      </header>

      <section className="admin-kpis">
        <Kpi label="Active orgs" value={activeOrgs.toString()} />
        <Kpi label="Trialing" value={trialing.toString()} />
        <Kpi label="Paying" value={activeSubs.toString()} />
        <Kpi label="New demo requests" value={newDemos.toString()} />
      </section>

      <section className="admin-kpis">
        <Kpi label="MRR (INR)" value={`₹${mrrInr.toLocaleString("en-IN")}`} />
        <Kpi label="ARR (INR est.)" value={`₹${arrInr.toLocaleString("en-IN")}`} />
        <Kpi label="MRR (USD)" value={`$${mrrUsd.toLocaleString("en-US")}`} />
        <Kpi label="Open support tickets" value={openTickets.toString()} />
      </section>

      <section style={{ marginTop: 32 }}>
        <h2 className="display" style={{ fontSize: 20, marginBottom: 12 }}>Revenue this month</h2>
        <div className="admin-kpis">
          <Kpi label="Paid MTD (INR)" value={`₹${paidMtdInr.toLocaleString("en-IN")}`} />
          <Kpi label="Paid MTD (USD)" value={`$${paidMtdUsd.toLocaleString("en-US")}`} />
        </div>
      </section>
    </>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="kpi">
      <div className="label">{label}</div>
      <div className="value">{value}</div>
    </div>
  );
}
