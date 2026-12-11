import type { Metadata } from "next";
import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Support — Admin" };

export default async function SupportPage() {
  const s = createServiceClient();
  const { data: tickets } = await s.from("support_tickets")
    .select("id, subject, status, priority, opened_by_email, created_at, organizations ( name )")
    .order("created_at", { ascending: false })
    .limit(500);

  return (
    <>
      <header>
        <h1 className="display">Support</h1>
        <p>Open tickets from the contact form and signed-in customers.</p>
      </header>

      <table className="admin-table">
        <thead><tr><th>When</th><th>Subject</th><th>From</th><th>Org</th><th>Priority</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {(tickets ?? []).map((t) => {
            const org = (t.organizations as unknown as { name?: string } | null)?.name;
            return (
              <tr key={t.id}>
                <td className="text-subtle" style={{ fontSize: 13 }}>{new Date(t.created_at).toLocaleString()}</td>
                <td><strong>{t.subject}</strong></td>
                <td>{t.opened_by_email}</td>
                <td>{org ?? "—"}</td>
                <td><span className="pill">{t.priority}</span></td>
                <td><span className="pill">{t.status}</span></td>
                <td><Link href={`/admin/support/${t.id}`}>Open →</Link></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
