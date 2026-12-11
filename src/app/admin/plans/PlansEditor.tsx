"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Plan = {
  id: string;
  code: string;
  name: string;
  tagline: string | null;
  price_inr_month: number;
  price_inr_year: number;
  price_usd_month: number;
  price_usd_year: number;
  max_seats: number;
  max_storage_mb: number;
  ai_credits_month: number;
  is_public: boolean;
  sort_order: number;
};

export default function PlansEditor({ plans }: { plans: Plan[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(plans);
  const [saving, setSaving] = useState<string | null>(null);

  function update(idx: number, patch: Partial<Plan>) {
    setRows(rows.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  }

  async function save(idx: number) {
    const row = rows[idx];
    setSaving(row.id);
    const r = await fetch(`/api/admin/plans/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(row),
    });
    setSaving(null);
    if (!r.ok) {
      const body = await r.json().catch(() => ({}));
      alert(body?.error ?? "Save failed");
    } else {
      router.refresh();
    }
  }

  return (
    <table className="admin-table">
      <thead>
        <tr>
          <th>Code</th>
          <th>Name</th>
          <th>INR /mo</th>
          <th>INR /yr</th>
          <th>USD /mo</th>
          <th>USD /yr</th>
          <th>Seats</th>
          <th>AI /mo</th>
          <th>Public</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {rows.map((p, i) => (
          <tr key={p.id}>
            <td className="mono">{p.code}</td>
            <td><input value={p.name} onChange={(e) => update(i, { name: e.target.value })} style={cellInput} /></td>
            <td><input type="number" value={p.price_inr_month} onChange={(e) => update(i, { price_inr_month: Number(e.target.value) })} style={cellInput} /></td>
            <td><input type="number" value={p.price_inr_year}  onChange={(e) => update(i, { price_inr_year: Number(e.target.value) })} style={cellInput} /></td>
            <td><input type="number" value={p.price_usd_month} onChange={(e) => update(i, { price_usd_month: Number(e.target.value) })} style={cellInput} /></td>
            <td><input type="number" value={p.price_usd_year}  onChange={(e) => update(i, { price_usd_year: Number(e.target.value) })} style={cellInput} /></td>
            <td><input type="number" value={p.max_seats} onChange={(e) => update(i, { max_seats: Number(e.target.value) })} style={cellInput} /></td>
            <td><input type="number" value={p.ai_credits_month} onChange={(e) => update(i, { ai_credits_month: Number(e.target.value) })} style={cellInput} /></td>
            <td><input type="checkbox" checked={p.is_public} onChange={(e) => update(i, { is_public: e.target.checked })} /></td>
            <td>
              <button onClick={() => save(i)} className="btn btn-secondary" disabled={saving === p.id} style={{ padding: "4px 10px", fontSize: 12 }}>
                {saving === p.id ? "Saving…" : "Save"}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const cellInput: React.CSSProperties = {
  width: "100%", padding: "6px 8px", border: "1px solid var(--c-border)", borderRadius: 4, fontFamily: "inherit", fontSize: 13,
};
