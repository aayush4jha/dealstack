"use client";

import { useState } from "react";
import Link from "next/link";
import { brand } from "@/lib/brand";
import type { Entitlement } from "@/lib/entitlements";
import type { PlanDef } from "@/lib/plans";

type Invoice = {
  number: string | null;
  amount: number;
  currency: string;
  status: string;
  issued_at: string;
  pdf_url: string | null;
  provider: string;
};

export default function BillingClient({
  orgId, orgName, ent, plans, invoices, trialDays, isIndia, formatMoney,
}: {
  orgId: string;
  orgName: string;
  ent: Entitlement | null;
  plans: PlanDef[];
  invoices: Invoice[];
  trialDays: number | null;
  isIndia: boolean;
  formatMoney: (amount: number, cur: "INR" | "USD") => string;
  publishableKeys: { razorpay: string; stripe: string };
}) {
  const [busy, setBusy] = useState(false);
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly");

  async function subscribe(planCode: PlanDef["code"]) {
    if (planCode === "enterprise") {
      window.location.href = "/contact?intent=enterprise";
      return;
    }
    setBusy(true);
    try {
      const endpoint = isIndia
        ? "/api/billing/checkout/razorpay"
        : "/api/billing/checkout/stripe";
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organization_id: orgId, plan: planCode, cycle }),
      });
      const body = await r.json();
      if (!r.ok) throw new Error(body?.error ?? "Could not start checkout");
      if (body.url) {
        // Stripe
        window.location.href = body.url;
      } else {
        // Razorpay — open checkout widget
        openRazorpayCheckout(body.subscription_id, body.razorpay_key_id);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not start checkout");
    } finally {
      setBusy(false);
    }
  }

  function openRazorpayCheckout(subscriptionId: string, keyId: string) {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      const w = window as unknown as { Razorpay: new (options: unknown) => { open: () => void } };
      const rzp = new w.Razorpay({
        key: keyId,
        subscription_id: subscriptionId,
        name: brand.name,
        description: `${orgName} subscription`,
        theme: { color: "#1a3f2e" },
        handler: () => {
          // Webhook is the source of truth; just land back on billing.
          window.location.href = "/settings/billing?checkout=success";
        },
      });
      rzp.open();
    };
    document.body.appendChild(script);
  }

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "48px 24px" }}>
      <Link href="/" className="nav-brand" style={{ fontSize: 22, display: "inline-block", marginBottom: 32 }}>{brand.name}</Link>
      <h1 className="display" style={{ fontSize: 40, marginBottom: 8 }}>Billing</h1>
      <p className="text-muted" style={{ fontSize: 16, marginBottom: 32 }}>{orgName}</p>

      <div className="card" style={{ padding: 24, marginBottom: 32 }}>
        <h3 style={{ fontSize: 16, marginBottom: 8 }}>Current plan</h3>
        {ent ? (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontSize: 22, fontFamily: "var(--font-display)" }}>{ent.plan_name}</div>
              <div className="text-subtle" style={{ fontSize: 13, marginTop: 4 }}>
                Status: <strong>{ent.status}</strong>
                {trialDays !== null && <> · <strong>{trialDays}</strong> trial day{trialDays !== 1 && "s"} left</>}
                {ent.current_period_end && ent.status === "active" && <> · renews {new Date(ent.current_period_end).toLocaleDateString()}</>}
              </div>
            </div>
            <div style={{ display: "flex", gap: 24, color: "var(--c-fg-muted)", fontSize: 13 }}>
              <div><div className="eyebrow">Seats</div><div>{ent.max_seats === 0 ? "Unlimited" : ent.max_seats}</div></div>
              <div><div className="eyebrow">AI / mo</div><div>{ent.ai_credits_month === 0 ? "Unlimited" : ent.ai_credits_month.toLocaleString()}</div></div>
              <div><div className="eyebrow">Storage</div><div>{ent.max_storage_mb === 0 ? "Unlimited" : `${Math.round(ent.max_storage_mb / 1024)} GB`}</div></div>
            </div>
          </div>
        ) : (
          <p className="text-muted">No active subscription. Pick a plan below.</p>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <h2 className="display" style={{ fontSize: 24 }}>Change plan</h2>
        <div role="radiogroup" aria-label="Cycle" style={{ display: "inline-flex", background: "var(--c-bg-muted)", border: "1px solid var(--c-border)", borderRadius: 999, padding: 4 }}>
          {(["monthly", "annual"] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCycle(c)}
              style={{
                padding: "6px 14px", borderRadius: 999, border: "none",
                background: cycle === c ? "var(--c-surface)" : "transparent",
                color: cycle === c ? "var(--c-fg)" : "var(--c-fg-subtle)",
                fontSize: 13, fontWeight: 500, cursor: "pointer",
                fontFamily: "inherit",
              }}
            >{c === "monthly" ? "Monthly" : "Annual · save ~17%"}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 48 }}>
        {plans.map((p) => (
          <div key={p.code} className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 17, marginBottom: 4 }}>{p.name}</h3>
            <p className="text-subtle" style={{ fontSize: 13, marginBottom: 16 }}>{p.tagline}</p>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 28, marginBottom: 16 }}>
              {isIndia
                ? formatMoney(cycle === "monthly" ? p.priceInrMonth : p.priceInrYear, "INR")
                : formatMoney(cycle === "monthly" ? p.priceUsdMonth : p.priceUsdYear, "USD")}
              <span className="text-subtle" style={{ fontSize: 13 }}> /{cycle === "monthly" ? "mo" : "yr"}</span>
            </div>
            <button
              onClick={() => subscribe(p.code)}
              disabled={busy || ent?.plan_code === p.code}
              className="btn btn-primary"
              style={{ width: "100%", justifyContent: "center" }}
            >
              {ent?.plan_code === p.code ? "Current plan" : busy ? "…" : `Switch to ${p.name}`}
            </button>
          </div>
        ))}
      </div>

      <h2 className="display" style={{ fontSize: 24, marginBottom: 16 }}>Invoices</h2>
      {invoices.length === 0 ? (
        <p className="text-muted">No invoices yet.</p>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--c-border)" }}>
                <th style={{ textAlign: "left", padding: "12px 16px", fontSize: 12, color: "var(--c-fg-subtle)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Number</th>
                <th style={{ textAlign: "left", padding: "12px 16px", fontSize: 12, color: "var(--c-fg-subtle)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Date</th>
                <th style={{ textAlign: "right", padding: "12px 16px", fontSize: 12, color: "var(--c-fg-subtle)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Amount</th>
                <th style={{ textAlign: "left", padding: "12px 16px", fontSize: 12, color: "var(--c-fg-subtle)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv, i) => (
                <tr key={i} style={{ borderBottom: "1px solid var(--c-border)" }}>
                  <td style={{ padding: "12px 16px" }} className="mono">{inv.number ?? "—"}</td>
                  <td style={{ padding: "12px 16px" }}>{new Date(inv.issued_at).toLocaleDateString()}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right" }}>{formatMoney(inv.amount / 100, inv.currency as "INR" | "USD")}</td>
                  <td style={{ padding: "12px 16px" }}>{inv.status}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right" }}>
                    {inv.pdf_url ? <a href={inv.pdf_url}>Download</a> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

type PlanCode = PlanDef["code"];
