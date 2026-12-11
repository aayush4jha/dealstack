import type { Metadata } from "next";
import { createServiceClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Users — Admin" };

export default async function UsersPage() {
  const s = createServiceClient();
  const { data: users } = await s.from("profiles")
    .select("id, email, name, created_at, default_organization_id, memberships ( organization_id, is_owner, organizations ( name ) )")
    .order("created_at", { ascending: false })
    .limit(500);

  return (
    <>
      <header>
        <h1 className="display">Users</h1>
        <p>Platform-wide user accounts.</p>
      </header>

      <table className="admin-table">
        <thead><tr><th>Email</th><th>Name</th><th>Orgs</th><th>Owns</th><th>Signed up</th></tr></thead>
        <tbody>
          {(users ?? []).map((u) => {
            const mem = u.memberships as unknown as Array<{ organization_id: string; is_owner: boolean; organizations: { name: string } | null }> | null;
            const orgs = mem ?? [];
            const owned = orgs.filter((m) => m.is_owner).length;
            return (
              <tr key={u.id}>
                <td><strong>{u.email}</strong></td>
                <td>{u.name ?? "—"}</td>
                <td>{orgs.map((m) => m.organizations?.name).filter(Boolean).join(", ") || "—"}</td>
                <td>{owned}</td>
                <td className="text-subtle">{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
