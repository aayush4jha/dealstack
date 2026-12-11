"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = ["open", "pending", "resolved", "closed"];

export default function TicketReply({ ticketId, currentStatus }: { ticketId: string; currentStatus: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [status, setStatus] = useState(currentStatus);
  const [internal, setInternal] = useState(false);
  const [sending, setSending] = useState(false);

  async function send() {
    if (!body.trim()) return;
    setSending(true);
    try {
      await fetch(`/api/admin/tickets/${ticketId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body, status, is_internal: internal }),
      });
      setBody("");
      router.refresh();
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="card" style={{ padding: 20, marginTop: 16 }}>
      <h3 style={{ fontSize: 16, marginBottom: 12 }}>Reply</h3>
      <textarea
        rows={5}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={internal ? "Internal note (not sent to customer)" : "Reply to customer…"}
        style={{ width: "100%", padding: 10, border: "1px solid var(--c-border-strong)", borderRadius: 6, fontFamily: "inherit", fontSize: 14 }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12, flexWrap: "wrap", gap: 12 }}>
        <label style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
          <input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} /> Internal note
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ padding: "8px 12px", border: "1px solid var(--c-border-strong)", borderRadius: 6, fontFamily: "inherit", fontSize: 13 }}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button onClick={send} disabled={sending || !body.trim()} className="btn btn-primary">
            {sending ? "Sending…" : internal ? "Add note" : "Reply"}
          </button>
        </div>
      </div>
    </div>
  );
}
