"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { TRIAL_DAYS, type PlanCode } from "@/lib/plans";

const ORG_TYPES = [
  { v: "vc_fund", label: "Venture capital fund" },
  { v: "family_office", label: "Family office" },
  { v: "angel_group", label: "Angel syndicate" },
  { v: "accelerator", label: "Accelerator / incubator" },
  { v: "corporate_vc", label: "Corporate VC" },
  { v: "solo_gp", label: "Solo GP" },
  { v: "other", label: "Other" },
];

export default function OnboardingClient({
  userEmail,
  userName,
  planCode,
  planName,
}: {
  userEmail: string;
  userName: string;
  planCode: PlanCode;
  planName: string;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/onboarding/create-org", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("org_name"),
          org_type: fd.get("org_type"),
          country: fd.get("country"),
          gstin: fd.get("gstin") || null,
          plan: planCode,
        }),
      });
      const body = await r.json();
      if (!r.ok) throw new Error(body?.error ?? "Could not create workspace");
      // Hand off to the core app on the apex domain.
      router.push("/post-signup");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create workspace");
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <form onSubmit={onSubmit} className="card" style={{ maxWidth: 560, width: "100%", padding: 40 }}>
        <Link href="/" className="nav-brand" style={{ fontSize: 22, marginBottom: 24, display: "inline-block" }}>{brand.name}</Link>
        <h1 style={{ fontSize: 26, marginBottom: 8 }}>Set up your workspace</h1>
        <p className="text-muted" style={{ fontSize: 14, marginBottom: 24 }}>
          Signed in as <strong>{userEmail}</strong>. Starting a {TRIAL_DAYS}-day <strong>{planName}</strong> trial.
        </p>

        <div className="field">
          <label htmlFor="org_name">Fund / organization name</label>
          <input id="org_name" name="org_name" required autoFocus defaultValue="" />
          <span className="hint">This is how teammates will see your workspace in the sidebar.</span>
        </div>

        <div className="field">
          <label htmlFor="org_type">Organization type</label>
          <select id="org_type" name="org_type" defaultValue="vc_fund">
            {ORG_TYPES.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}
          </select>
        </div>

        <div className="grid grid-2" style={{ gap: 12 }}>
          <div className="field">
            <label htmlFor="country">Country</label>
            <select id="country" name="country" defaultValue="IN">
              <option value="IN">India</option>
              <option value="US">United States</option>
              <option value="GB">United Kingdom</option>
              <option value="SG">Singapore</option>
              <option value="AE">UAE</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="gstin">GSTIN <span style={{ fontWeight: 400, color: "var(--c-fg-subtle)" }}>(optional)</span></label>
            <input id="gstin" name="gstin" maxLength={15} placeholder="27AAAAA0000A1Z5" />
          </div>
        </div>

        {error && <div className="field"><span className="error">{error}</span></div>}

        <button type="submit" disabled={submitting} className="btn btn-primary btn-lg" style={{ width: "100%", justifyContent: "center" }}>
          {submitting ? "Creating your workspace…" : "Create workspace & start trial"}
        </button>

        <p className="text-subtle" style={{ fontSize: 12, marginTop: 20, textAlign: "center" }}>
          No credit card. Trial ends on its own — nothing charged automatically.
          <br/>Welcome, {userName || "there"}.
        </p>
      </form>
    </div>
  );
}
