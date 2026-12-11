import type { Metadata } from "next";
import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Organizations — Admin" };

export default async function OrganizationsPage() {
  const s = createServiceClient();
  const { data: orgs } = await s.from("organizations")
    .select("id, name, slug, org_type, country, status, created_at, memberships ( id ), subscriptions ( status, plans ( code, name ) )")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <>
      <header>
        <h1 className="display">Organizations</h1>
        <p>Every tenant. Active, suspended and deleted.</p>
      </header>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Country</th>
            <th>Plan</th>
            <th>Status</th>
            <th>Members</th>
            <th>Created</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {(orgs ?? []).map((o) => {
            const subs = o.subscriptions as unknown as Array<{ status: string; plans: { code: string; name: string } | null }> | null;
            const latest = subs?.[0];
            const members = (o.memberships as unknown as unknown[] | null)?.length ?? 0;
            return (
              <tr key={o.id}>
                <td><strong>{o.name}</strong><div className="text-subtle" style={{ fontSize: 11 }}>{o.slug}</div></td>
                <td>{o.org_type ?? "—"}</td>
                <td>{o.country ?? "—"}</td>
                <td>{latest?.plans?.name ?? "—"}</td>
                <td>
                  <span className="pill" style={{
                    background: o.status === "active" ? "var(--c-bg-muted)" : "#fff4f0",
                    color: o.status === "active" ? "var(--c-fg-muted)" : "var(--c-danger)",
                  }}>{o.status}</span>
                </td>
                <td>{members}</td>
                <td className="text-subtle" style={{ fontSize: 13 }}>{new Date(o.created_at).toLocaleDateString()}</td>
                <td><Link href={`/admin/organizations/${o.id}`}>Open →</Link></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
