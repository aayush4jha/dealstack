"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import type { PlanDef } from "@/lib/plans";
import { formatInr, formatUsd } from "@/lib/plans";

type Currency = "INR" | "USD";
type Cycle = "monthly" | "annual";

export default function PricingTable({ plans }: { plans: PlanDef[] }) {
  const [currency, setCurrency] = useState<Currency>("INR");
  const [cycle, setCycle] = useState<Cycle>("monthly");
  const publicPlans = plans.filter((p) => p.public);

  return (
    <section style={{ paddingTop: 16, paddingBottom: 64 }}>
      <div className="container">
        <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 32, flexWrap: "wrap" }}>
          <Toggle
            value={currency}
            onChange={setCurrency}
            options={[{ v: "INR", label: "INR ₹" }, { v: "USD", label: "USD $" }]}
            aria="Currency"
          />
          <Toggle
            value={cycle}
            onChange={setCycle}
            options={[{ v: "monthly", label: "Monthly" }, { v: "annual", label: "Annual · save ~17%" }]}
            aria="Billing cycle"
          />
        </div>

        <div className="grid grid-4" style={{ gap: 20 }}>
          {publicPlans.map((p) => (
            <PlanCard key={p.code} plan={p} currency={currency} cycle={cycle} />
          ))}
        </div>

        <p className="text-subtle text-center" style={{ fontSize: 13, marginTop: 24 }}>
          Prices exclude GST. Annual plans billed once, upfront.
        </p>
      </div>
    </section>
  );
}

function Toggle<T extends string>({
  value, onChange, options, aria,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { v: T; label: string }[];
  aria: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={aria}
      style={{
        display: "inline-flex",
        background: "var(--c-bg-muted)",
        border: "1px solid var(--c-border)",
        borderRadius: 999,
        padding: 4,
      }}
    >
      {options.map((o) => (
        <button
          key={o.v}
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            border: "none",
            background: value === o.v ? "var(--c-surface)" : "transparent",
            color: value === o.v ? "var(--c-fg)" : "var(--c-fg-subtle)",
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
            boxShadow: value === o.v ? "var(--shadow-sm)" : "none",
            transition: "all var(--t-fast) var(--ease)",
            fontFamily: "inherit",
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function PlanCard({ plan, currency, cycle }: { plan: PlanDef; currency: Currency; cycle: Cycle }) {
  const isEnterprise = plan.code === "enterprise";
  const price = isEnterprise
    ? "Custom"
    : currency === "INR"
    ? cycle === "monthly" ? plan.priceInrMonth : plan.priceInrYear
    : cycle === "monthly" ? plan.priceUsdMonth : plan.priceUsdYear;
  const formatted = typeof price === "number"
    ? currency === "INR" ? formatInr(price) : formatUsd(price)
    : price;
  const per = isEnterprise ? "" : cycle === "monthly" ? " / month" : " / year";

  const popular = plan.mostPopular;

  return (
    <div
      className="card"
      style={{
        position: "relative",
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 20,
        borderColor: popular ? "var(--c-fg)" : undefined,
        background: popular ? "var(--c-fg)" : undefined,
        color: popular ? "var(--c-bg)" : undefined,
      }}
    >
      {popular && (
        <span className="pill pill-highlight" style={{ position: "absolute", top: -12, right: 16 }}>
          Most popular
        </span>
      )}
      <div>
        <h3 style={{ fontSize: 18, marginBottom: 4, color: "inherit" }}>{plan.name}</h3>
        <p style={{ fontSize: 13, color: popular ? "rgba(255,255,255,0.7)" : "var(--c-fg-subtle)", margin: 0 }}>
          {plan.tagline}
        </p>
      </div>
      <div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ fontSize: 36, fontWeight: 500, fontFamily: "var(--font-display)", color: "inherit" }}>
            {formatted}
          </span>
          {per && <span style={{ fontSize: 13, color: popular ? "rgba(255,255,255,0.7)" : "var(--c-fg-subtle)" }}>{per}</span>}
        </div>
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
        {plan.highlights.map((h) => (
          <li key={h} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14 }}>
            <Check size={16} strokeWidth={2} style={{ marginTop: 2, flexShrink: 0, color: popular ? "#9ef0b7" : "var(--c-accent)" }} />
            <span dangerouslySetInnerHTML={{ __html: h }} />
          </li>
        ))}
      </ul>
      <Link
        href={isEnterprise ? "/contact?intent=enterprise" : `/signup?plan=${plan.code}`}
        className="btn"
        style={{
          justifyContent: "center",
          background: popular ? "#fff" : "var(--c-accent)",
          color: popular ? "var(--c-fg)" : "var(--c-accent-fg)",
          borderColor: "transparent",
          width: "100%",
        }}
      >
        {isEnterprise ? "Talk to sales" : "Start free trial"}
      </Link>
    </div>
  );
}
