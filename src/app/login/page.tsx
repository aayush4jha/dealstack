"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { brand } from "@/lib/brand";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signInWithGoogle() {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?intent=signin`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) throw error;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div className="card" style={{ maxWidth: 400, width: "100%", padding: 32 }}>
        <Link href="/" className="nav-brand" style={{ fontSize: 22, marginBottom: 24, display: "inline-block" }}>{brand.name}</Link>
        <h1 style={{ fontSize: 24, marginBottom: 8 }}>Sign in</h1>
        <p className="text-muted" style={{ fontSize: 14, marginBottom: 24 }}>
          Welcome back. Sign in to continue.
        </p>
        <button className="btn btn-primary" onClick={signInWithGoogle} disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
          {loading ? "Opening Google…" : "Continue with Google"}
        </button>
        {error && <div className="error" style={{ marginTop: 12 }}>{error}</div>}
        <p className="text-subtle" style={{ fontSize: 13, marginTop: 24 }}>
          Don&apos;t have an account? <Link href="/signup">Start a free trial</Link>
        </p>
      </div>
    </div>
  );
}
