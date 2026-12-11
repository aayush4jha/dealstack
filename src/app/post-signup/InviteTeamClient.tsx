"use client";

import { useState } from "react";
import Link from "next/link";
import { brand } from "@/lib/brand";

export default function InviteTeamClient({
  organizationId,
  orgName,
  appUrl,
}: {
  organizationId: string;
  orgName: string;
  appUrl: string;
}) {
  const [emails, setEmails] = useState<string[]>(["", "", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(0);

  function update(i: number, v: string) {
    const next = [...emails];
    next[i] = v;
    setEmails(next);
  }

  async function sendInvites() {
    setSubmitting(true);
    const valid = emails.map((e) => e.trim()).filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
    if (valid.length === 0) {
      setSubmitting(false);
      return;
    }
    const r = await fetch("/api/onboarding/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organization_id: organizationId, emails: valid }),
    });
    if (r.ok) setSent(valid.length);
    setSubmitting(false);
  }

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div className="card" style={{ maxWidth: 560, width: "100%", padding: 40 }}>
        <Link href="/" className="nav-brand" style={{ fontSize: 22, marginBottom: 24, display: "inline-block" }}>{brand.name}</Link>
        <h1 style={{ fontSize: 26, marginBottom: 8 }}>Invite your team</h1>
        <p className="text-muted" style={{ fontSize: 14, marginBottom: 24 }}>
          {orgName} is ready. Add teammates now or skip and do it later from Settings.
          {sent > 0 && <span style={{ color: "var(--c-success)" }}> &nbsp;{sent} invite{sent !== 1 && "s"} sent.</span>}
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
          {emails.map((e, i) => (
            <input
              key={i}
              type="email"
              placeholder="teammate@fund.com"
              value={e}
              onChange={(ev) => update(i, ev.target.value)}
              style={{
                padding: "10px 12px",
                border: "1px solid var(--c-border-strong)",
                borderRadius: 6,
                fontFamily: "inherit",
                fontSize: 14,
              }}
            />
          ))}
          <button
            onClick={() => setEmails([...emails, ""])}
            className="btn btn-ghost"
            style={{ alignSelf: "flex-start", paddingLeft: 0 }}
          >
            + Add another
          </button>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button
            type="button"
            disabled={submitting}
            onClick={sendInvites}
            className="btn btn-secondary"
            style={{ flex: 1, justifyContent: "center" }}
          >
            {submitting ? "Sending…" : "Send invites"}
          </button>
          <a
            href={appUrl}
            className="btn btn-primary"
            style={{ flex: 1, justifyContent: "center" }}
          >
            Open workspace &rarr;
          </a>
        </div>

        <p className="text-subtle" style={{ fontSize: 12, marginTop: 20, textAlign: "center" }}>
          Invites can be managed from Settings &rarr; Team at any time.
        </p>
      </div>
    </div>
  );
}
