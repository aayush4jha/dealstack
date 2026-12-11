import type { Metadata } from "next";
import { createServiceClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Subscriptions — Admin" };

export default async function SubsPage() {
  const s = createServiceClient();
  const { data: subs } = await s.from("subscriptions")
    .select("id, status, provider, currency, billing_cycle, trial_end, current_period_end, created_at, organizations ( name ), plans ( name, code )")
    .order("created_at", { ascending: false })
    .limit(500);

  const byStatus: Record<string, number> = {};
  for (const sub of subs ?? []) byStatus[sub.status] = (byStatus[sub.status] ?? 0) + 1;

  return (
    <>
      <header>
        <h1 className="display">Subscriptions</h1>
        <p>All subscription state across providers.</p>
      </header>

      <section className="admin-kpis">
        {["trialing", "active", "past_due", "cancelled", "expired", "incomplete"].map((k) => (
          <div className="kpi" key={k}>
            <div className="label">{k.replace("_", " ")}</div>
            <div className="value">{byStatus[k] ?? 0}</div>
          </div>
        ))}
      </section>

      <table className="admin-table">
        <thead><tr><th>Organization</th><th>Plan</th><th>Status</th><th>Provider</th><th>Cycle</th><th>Currency</th><th>Trial ends</th><th>Period ends</th></tr></thead>
        <tbody>
          {(subs ?? []).map((sub) => {
            const org = (sub.organizations as unknown as { name?: string } | null)?.name ?? "—";
            const plan = (sub.plans as unknown as { name?: string } | null)?.name ?? "—";
            return (
              <tr key={sub.id}>
                <td>{org}</td>
                <td>{plan}</td>
                <td><span className="pill">{sub.status}</span></td>
                <td>{sub.provider}</td>
                <td>{sub.billing_cycle}</td>
                <td>{sub.currency}</td>
                <td>{sub.trial_end ? new Date(sub.trial_end).toLocaleDateString() : "—"}</td>
                <td>{sub.current_period_end ? new Date(sub.current_period_end).toLocaleDateString() : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
