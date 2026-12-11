"use client";

import { useState, useTransition } from "react";

const STATUSES = ["new", "contacted", "qualified", "demo_scheduled", "demo_held", "won", "lost", "spam"];

type Row = {
  id: string;
  name: string;
  work_email: string;
  company: string | null;
  modules_of_interest: string[] | null;
  status: string;
  created_at: string;
};

export default function DemoRow({ row }: { row: Row }) {
  const [status, setStatus] = useState(row.status);
  const [pending, start] = useTransition();

  function onChange(s: string) {
    setStatus(s);
    start(async () => {
      await fetch(`/api/admin/demos/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: s }),
      });
    });
  }

  return (
    <tr>
      <td className="text-subtle" style={{ fontSize: 13 }}>{new Date(row.created_at).toLocaleString()}</td>
      <td><strong>{row.name}</strong></td>
      <td><a href={`mailto:${row.work_email}`}>{row.work_email}</a></td>
      <td>{row.company ?? "—"}</td>
      <td style={{ fontSize: 12, color: "var(--c-fg-subtle)" }}>
        {(row.modules_of_interest ?? []).join(", ") || "—"}
      </td>
      <td>
        <select
          value={status}
          onChange={(e) => onChange(e.target.value)}
          disabled={pending}
          style={{ fontSize: 12, padding: "4px 8px", border: "1px solid var(--c-border)", borderRadius: 6, fontFamily: "inherit" }}
        >
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </td>
    </tr>
  );
}
