"use client";

import { useState } from "react";
import { brand } from "@/lib/brand";

const MODULES = [
  { v: "dealflow", label: "Deal flow" },
  { v: "portfolio", label: "Portfolio" },
  { v: "fund", label: "Fund operations" },
  { v: "legal", label: "Legal & SHA" },
  { v: "ai", label: "AI chat" },
  { v: "analytics", label: "Analytics" },
  { v: "integrations", label: "Integrations (Gmail / WhatsApp)" },
];

const ORG_TYPES = [
  { v: "vc_fund", label: "Venture capital fund" },
  { v: "multi_fund", label: "Multi-fund manager" },
  { v: "family_office", label: "Family office" },
  { v: "angel_group", label: "Angel syndicate" },
  { v: "accelerator", label: "Accelerator / incubator" },
  { v: "corporate_vc", label: "Corporate VC" },
  { v: "solo_gp", label: "Solo GP" },
  { v: "other", label: "Other" },
];

const TEAM_SIZES = [
  { v: "1",     label: "Just me" },
  { v: "2-5",   label: "2–5" },
  { v: "6-10",  label: "6–10" },
  { v: "11-25", label: "11–25" },
  { v: "26+",   label: "26+" },
];

export default function DemoBookingForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "ok" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setError(null);

    const form = e.currentTarget;
    const fd = new FormData(form);
    const modules_of_interest = fd.getAll("modules").map(String);
    const payload = {
      name: fd.get("name"),
      work_email: fd.get("work_email"),
      phone: fd.get("phone"),
      company: fd.get("company"),
      org_type: fd.get("org_type"),
      team_size: fd.get("team_size"),
      modules_of_interest,
      current_software: fd.get("current_software"),
      additional_requirements: fd.get("additional_requirements"),
      source: "website",
      utm: readUtm(),
    };

    try {
      const r = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!r.ok) {
        const body = await r.json().catch(() => ({}));
        throw new Error(body?.error ?? "Could not submit");
      }
      setStatus("ok");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not submit");
    }
  }

  if (status === "ok") {
    const calendly = process.env.NEXT_PUBLIC_CALENDLY_URL;
    return (
      <div className="card" style={{ padding: 40, textAlign: "center" }}>
        <h3 className="display" style={{ fontSize: 28, marginBottom: 12 }}>Got it — talk soon.</h3>
        <p className="text-muted" style={{ fontSize: 15, marginBottom: 24 }}>
          A real person on our team will reply within one business day to confirm the demo.
          You&apos;ll also get an email confirmation at the address you provided.
        </p>
        {calendly && (
          <>
            <p className="text-muted" style={{ fontSize: 14 }}>Want to pick a slot now?</p>
            <a href={calendly} className="btn btn-primary btn-lg" style={{ marginTop: 12 }}>
              Pick a time on Calendly
            </a>
          </>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card" style={{ padding: 40 }}>
      <div className="grid grid-2">
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" required autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="work_email">Work email</label>
          <input id="work_email" name="work_email" type="email" required autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone (optional)</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" />
        </div>
        <div className="field">
          <label htmlFor="company">Company / fund name</label>
          <input id="company" name="company" required />
        </div>
        <div className="field">
          <label htmlFor="org_type">Organization type</label>
          <select id="org_type" name="org_type" defaultValue="vc_fund">
            {ORG_TYPES.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="team_size">Team size</label>
          <select id="team_size" name="team_size" defaultValue="2-5">
            {TEAM_SIZES.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div className="field">
        <label>Modules of interest</label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8, marginTop: 4 }}>
          {MODULES.map((m) => (
            <label key={m.v} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 400, color: "var(--c-fg-muted)" }}>
              <input type="checkbox" name="modules" value={m.v} /> {m.label}
            </label>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="current_software">What do you use today?</label>
        <input id="current_software" name="current_software" placeholder="e.g. Notion + Gmail + an Excel sheet" />
      </div>

      <div className="field">
        <label htmlFor="additional_requirements">Anything specific you want to see?</label>
        <textarea id="additional_requirements" name="additional_requirements" rows={4} placeholder="Optional. The more we know, the more useful the 30 minutes will be." />
      </div>

      {error && <div className="field"><span className="error">{error}</span></div>}

      <button type="submit" disabled={status === "submitting"} className="btn btn-primary btn-lg" style={{ width: "100%", justifyContent: "center" }}>
        {status === "submitting" ? "Submitting…" : "Request a demo"}
      </button>

      <p className="text-subtle" style={{ fontSize: 12, marginTop: 16, textAlign: "center" }}>
        By submitting you agree to receive a reply from {brand.name}. We will not add you to any marketing list without your consent.
      </p>
    </form>
  );
}

function readUtm() {
  if (typeof window === "undefined") return {};
  const p = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "persona"]) {
    const v = p.get(k);
    if (v) out[k] = v;
  }
  return out;
}
