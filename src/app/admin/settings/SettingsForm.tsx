"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const KEYS: { key: string; label: string; type: "text" | "bool"; help: string }[] = [
  { key: "announcement_banner",    label: "Announcement banner",    type: "text", help: "Shown at the top of the marketing site. Blank = hidden." },
  { key: "signup_open",             label: "Signup open",            type: "bool", help: "When false, /signup shows a waitlist message instead of opening Google OAuth." },
  { key: "hero_headline_override",  label: "Hero headline override", type: "text", help: "Replaces the home-page hero headline. Blank = default copy." },
  { key: "demo_calendly_url",       label: "Calendly URL (demo)",    type: "text", help: "Shown on the demo thank-you page. Also overrides NEXT_PUBLIC_CALENDLY_URL." },
];

export default function SettingsForm({ initial }: { initial: Record<string, unknown> }) {
  const router = useRouter();
  const [state, setState] = useState<Record<string, unknown>>(initial);
  const [saving, setSaving] = useState<string | null>(null);

  async function save(key: string) {
    setSaving(key);
    await fetch(`/api/admin/settings/${key}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: state[key] }),
    });
    setSaving(null);
    router.refresh();
  }

  return (
    <div>
      {KEYS.map((k) => (
        <div key={k.key} className="card" style={{ padding: 20, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
            <div>
              <h3 style={{ fontSize: 15, margin: 0 }}>{k.label}</h3>
              <div className="text-subtle" style={{ fontSize: 12, marginTop: 2 }}>{k.help}</div>
            </div>
            <button onClick={() => save(k.key)} disabled={saving === k.key} className="btn btn-secondary" style={{ padding: "6px 14px", fontSize: 12 }}>
              {saving === k.key ? "Saving…" : "Save"}
            </button>
          </div>
          {k.type === "text" ? (
            <input
              value={typeof state[k.key] === "string" ? (state[k.key] as string) : JSON.stringify(state[k.key] ?? "")}
              onChange={(e) => setState({ ...state, [k.key]: e.target.value })}
              style={{ width: "100%", padding: "8px 10px", border: "1px solid var(--c-border-strong)", borderRadius: 6, fontFamily: "inherit", fontSize: 14 }}
            />
          ) : (
            <label style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={!!state[k.key]} onChange={(e) => setState({ ...state, [k.key]: e.target.checked })} />
              Enabled
            </label>
          )}
        </div>
      ))}
    </div>
  );
}
