"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { PLANS, DEFAULT_TRIAL_PLAN, TRIAL_DAYS } from "@/lib/plans";

export default function SignupClient() {
  const params = useSearchParams();
  const requestedPlan = (params.get("plan") ?? DEFAULT_TRIAL_PLAN) as (typeof PLANS)[number]["code"];
  const plan = PLANS.find((p) => p.code === requestedPlan) ?? PLANS.find((p) => p.code === DEFAULT_TRIAL_PLAN)!;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startWithGoogle() {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?intent=signup&plan=${plan.code}`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) throw error;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign up");
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div className="card" style={{ maxWidth: 440, width: "100%", padding: 32 }}>
        <Link href="/" className="nav-brand" style={{ fontSize: 22, marginBottom: 24, display: "inline-block" }}>{brand.name}</Link>
        <h1 style={{ fontSize: 26, marginBottom: 8 }}>Start your {TRIAL_DAYS}-day trial</h1>
        <p className="text-muted" style={{ fontSize: 14, marginBottom: 20 }}>
          Plan: <strong>{plan.name}</strong>. No credit card to start.
        </p>
        <button
          className="btn btn-primary"
          onClick={startWithGoogle}
          disabled={loading}
          style={{ width: "100%", justifyContent: "center" }}
        >
          {loading ? "Opening Google…" : "Continue with Google"}
        </button>
        {error && <div className="error" style={{ marginTop: 12 }}>{error}</div>}
        <ul className="text-subtle" style={{ fontSize: 13, marginTop: 24, paddingLeft: 18 }}>
          <li>Create your organization in one step after signing in.</li>
          <li>Invite teammates whenever you&apos;re ready.</li>
          <li>Pick a plan at the end of trial — no automatic charge.</li>
        </ul>
        <p className="text-subtle" style={{ fontSize: 13, marginTop: 20 }}>
          Already using {brand.name}? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
