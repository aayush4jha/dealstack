import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Organization — Admin" };

export default async function OrgDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = createServiceClient();
  const { data: org } = await s.from("organizations").select("*").eq("id", id).single();
  if (!org) notFound();
  const { data: members } = await s.from("memberships")
    .select("user_id, role, is_owner, status, joined_at, profiles ( email, name )")
    .eq("organization_id", id);
  const { data: subs } = await s.from("subscriptions")
    .select("id, status, provider, currency, billing_cycle, trial_end, current_period_end, plans ( name )")
    .eq("organization_id", id)
    .order("created_at", { ascending: false });
  const { data: audit } = await s.from("platform_audit_log")
    .select("action, actor_email, created_at, details")
    .eq("organization_id", id)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <>
      <header>
        <h1 className="display">{org.name}</h1>
        <p><code>{org.slug}</code> · {org.org_type ?? "—"} · {org.country ?? "—"} · <span className="pill">{org.status}</span></p>
      </header>

      <h2 className="display" style={{ fontSize: 20, margin: "16px 0 10px" }}>Members ({members?.length ?? 0})</h2>
      <table className="admin-table">
        <thead><tr><th>Email</th><th>Name</th><th>Role</th><th>Owner</th><th>Status</th><th>Joined</th></tr></thead>
        <tbody>
          {(members ?? []).map((m) => {
            const prof = m.profiles as unknown as { email?: string; name?: string } | null;
            return (
              <tr key={m.user_id}>
                <td>{prof?.email ?? "—"}</td>
                <td>{prof?.name ?? "—"}</td>
                <td>{m.role}</td>
                <td>{m.is_owner ? "Yes" : "—"}</td>
                <td>{m.status}</td>
                <td className="text-subtle">{m.joined_at ? new Date(m.joined_at).toLocaleDateString() : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2 className="display" style={{ fontSize: 20, margin: "32px 0 10px" }}>Subscriptions</h2>
      <table className="admin-table">
        <thead><tr><th>Plan</th><th>Status</th><th>Provider</th><th>Cycle</th><th>Currency</th><th>Trial ends</th><th>Period ends</th></tr></thead>
        <tbody>
          {(subs ?? []).map((sub) => {
            const planName = (sub.plans as unknown as { name?: string } | null)?.name ?? "—";
            return (
              <tr key={sub.id}>
                <td>{planName}</td>
                <td>{sub.status}</td>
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

      <h2 className="display" style={{ fontSize: 20, margin: "32px 0 10px" }}>Recent audit log</h2>
      <table className="admin-table">
        <thead><tr><th>When</th><th>Actor</th><th>Action</th></tr></thead>
        <tbody>
          {(audit ?? []).map((a, i) => (
            <tr key={i}>
              <td className="text-subtle">{new Date(a.created_at).toLocaleString()}</td>
              <td>{a.actor_email ?? "—"}</td>
              <td className="mono" style={{ fontSize: 12 }}>{a.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
