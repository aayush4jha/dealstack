import type { Metadata } from "next";
import { createServiceClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Revenue — Admin" };

export default async function RevenuePage() {
  const s = createServiceClient();
  const { data: paid } = await s.from("invoices")
    .select("amount, currency, paid_at, organizations ( name )")
    .eq("status", "paid")
    .order("paid_at", { ascending: false })
    .limit(500);

  const last12 = buildMonthlySeries(paid ?? [], 12);

  return (
    <>
      <header>
        <h1 className="display">Revenue</h1>
        <p>Paid invoices over the last 12 months. INR and USD tracked separately.</p>
      </header>

      <section className="admin-kpis">
        <div className="kpi">
          <div className="label">Paid last 30 days (INR)</div>
          <div className="value">₹{sumLast(paid ?? [], "INR", 30).toLocaleString("en-IN")}</div>
        </div>
        <div className="kpi">
          <div className="label">Paid last 30 days (USD)</div>
          <div className="value">${sumLast(paid ?? [], "USD", 30).toLocaleString("en-US")}</div>
        </div>
        <div className="kpi">
          <div className="label">Paid YTD (INR)</div>
          <div className="value">₹{sumYtd(paid ?? [], "INR").toLocaleString("en-IN")}</div>
        </div>
        <div className="kpi">
          <div className="label">Paid YTD (USD)</div>
          <div className="value">${sumYtd(paid ?? [], "USD").toLocaleString("en-US")}</div>
        </div>
      </section>

      <h2 className="display" style={{ fontSize: 20, margin: "32px 0 10px" }}>Monthly</h2>
      <table className="admin-table">
        <thead><tr><th>Month</th><th>INR</th><th>USD</th><th>Count</th></tr></thead>
        <tbody>
          {last12.map((m) => (
            <tr key={m.label}>
              <td>{m.label}</td>
              <td>₹{m.inr.toLocaleString("en-IN")}</td>
              <td>${m.usd.toLocaleString("en-US")}</td>
              <td>{m.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

type Row = { amount: number; currency: string; paid_at: string | null };

function buildMonthlySeries(rows: Row[], months: number) {
  const out: { label: string; inr: number; usd: number; count: number }[] = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const inRange = rows.filter((r) => r.paid_at && new Date(r.paid_at) >= start && new Date(r.paid_at) < end);
    const inr = inRange.filter((r) => r.currency === "INR").reduce((a, r) => a + r.amount, 0) / 100;
    const usd = inRange.filter((r) => r.currency === "USD").reduce((a, r) => a + r.amount, 0) / 100;
    out.push({
      label: start.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      inr, usd, count: inRange.length,
    });
  }
  return out;
}

function sumLast(rows: Row[], currency: string, days: number) {
  const cutoff = new Date(Date.now() - days * 86_400_000);
  return rows.filter((r) => r.currency === currency && r.paid_at && new Date(r.paid_at) >= cutoff)
             .reduce((a, r) => a + r.amount, 0) / 100;
}
function sumYtd(rows: Row[], currency: string) {
  const jan = new Date(new Date().getFullYear(), 0, 1);
  return rows.filter((r) => r.currency === currency && r.paid_at && new Date(r.paid_at) >= jan)
             .reduce((a, r) => a + r.amount, 0) / 100;
}
