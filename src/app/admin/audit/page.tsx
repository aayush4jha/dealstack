import type { Metadata } from "next";
import { createServiceClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Audit log — Admin" };

export default async function AuditPage() {
  const s = createServiceClient();
  const { data: rows } = await s.from("platform_audit_log")
    .select("id, created_at, actor_email, action, entity_type, entity_id, organization_id, organizations ( name ), details")
    .order("created_at", { ascending: false })
    .limit(500);

  return (
    <>
      <header>
        <h1 className="display">Audit log</h1>
        <p>Every change touching an organization, every webhook, every admin action. Last 500 events.</p>
      </header>

      <table className="admin-table">
        <thead><tr><th>When</th><th>Action</th><th>Actor</th><th>Org</th><th>Entity</th></tr></thead>
        <tbody>
          {(rows ?? []).map((r) => {
            const orgName = (r.organizations as unknown as { name?: string } | null)?.name;
            return (
              <tr key={r.id}>
                <td className="text-subtle" style={{ fontSize: 12, whiteSpace: "nowrap" }}>{new Date(r.created_at).toLocaleString()}</td>
                <td className="mono" style={{ fontSize: 12 }}>{r.action}</td>
                <td>{r.actor_email ?? "system"}</td>
                <td>{orgName ?? "—"}</td>
                <td className="mono" style={{ fontSize: 11, color: "var(--c-fg-subtle)" }}>
                  {r.entity_type ? `${r.entity_type}:${r.entity_id?.slice(0, 8) ?? ""}` : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
