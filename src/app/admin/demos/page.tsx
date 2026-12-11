import type { Metadata } from "next";
import { createServiceClient } from "@/lib/supabase/server";
import DemoRow from "./DemoRow";

export const metadata: Metadata = { title: "Demos — Admin" };

export default async function DemosPage() {
  const s = createServiceClient();
  const { data: rows } = await s.from("demo_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  return (
    <>
      <header>
        <h1 className="display">Demo requests</h1>
        <p>Every lead from the marketing site, newest first.</p>
      </header>

      <table className="admin-table">
        <thead>
          <tr>
            <th>When</th>
            <th>Name</th>
            <th>Email</th>
            <th>Company</th>
            <th>Modules</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {(rows ?? []).map((r) => <DemoRow key={r.id} row={r} />)}
        </tbody>
      </table>
    </>
  );
}
