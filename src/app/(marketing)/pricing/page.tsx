import type { Metadata } from "next";
import { PLANS, TRIAL_DAYS } from "@/lib/plans";
import PricingTable from "@/components/marketing/PricingTable";
import { Section } from "@/components/marketing/Section";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple, transparent pricing for funds of every size. Start with a 14-day free trial.",
};

export default function PricingPage() {
  return (
    <>
      <section style={{ paddingTop: 72, paddingBottom: 32 }}>
        <div className="container text-center max-w-wide mx-auto">
          <span className="pill">Pricing</span>
          <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 64px)", marginTop: 20, marginBottom: 20 }}>
            Priced for the fund you are,<br/>not the one you may become.
          </h1>
          <p className="text-muted" style={{ fontSize: 18 }}>
            {TRIAL_DAYS}-day free trial on every plan. No credit card to start.
            Pay in INR via Razorpay, or USD via Stripe.
          </p>
        </div>
      </section>

      <PricingTable plans={PLANS} />

      <Section bg="subtle" eyebrow="Compare in detail" title="All features, all plans">
        <PricingMatrix />
      </Section>

      <Section eyebrow="FAQ" title="Billing questions, answered">
        <div className="max-w-wide mx-auto">
          {FAQS.map((f) => (
            <details key={f.q} style={{ borderTop: "1px solid var(--c-border)", padding: "20px 0" }}>
              <summary style={{ cursor: "pointer", fontWeight: 500, fontSize: 16 }}>{f.q}</summary>
              <p className="text-muted" style={{ marginTop: 12, fontSize: 15 }}>{f.a}</p>
            </details>
          ))}
        </div>
      </Section>
    </>
  );
}

const FAQS: { q: string; a: string }[] = [
  {
    q: "What happens after my 14-day trial ends?",
    a: "You'll be asked to pick a plan. Your data stays untouched for 30 days after the trial ends so you have time to decide. Nothing gets deleted silently.",
  },
  {
    q: "Can I change plans later?",
    a: "Yes. Upgrades take effect immediately, prorated against the current cycle. Downgrades apply at the end of the current cycle. You can switch between monthly and annual on any upgrade.",
  },
  {
    q: "Do you charge GST for Indian customers?",
    a: "Yes. 18% GST is added to Razorpay invoices. If you provide a GSTIN at checkout we'll issue a GST-compliant invoice you can claim as input credit.",
  },
  {
    q: "Is there an annual discount?",
    a: "Yes — annual billing gives you roughly two months free compared to month-to-month. Prices shown above already reflect that.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "In India, Razorpay handles UPI, net banking, cards (RuPay / Visa / Mastercard / Amex), wallets, and NACH e-mandate for auto-renew. International customers pay via Stripe (card). Enterprise can pay by bank transfer against a PO.",
  },
  {
    q: "Do you offer a non-profit or academic discount?",
    a: "We offer 50% off any plan for registered non-profits and research institutions. Reach out and we'll set it up.",
  },
  {
    q: "What's included in a 'seat'?",
    a: "Any teammate who logs into Dealstack and can see or change data. Pitch-form submitters, read-only external advisors, and auditors don't count against your seat cap.",
  },
  {
    q: "How do AI credits work?",
    a: "One credit = one AI chat answer or one document summary. Credits refresh monthly and don't roll over. You can top up at any time from the super-admin.",
  },
  {
    q: "Where is my data stored?",
    a: "Supabase Postgres in ap-south-1 (Mumbai) by default. Enterprise customers can request EU or US residency. Your data stays inside your tenant; it never trains any public model.",
  },
  {
    q: "What happens on cancellation?",
    a: "You can export everything (CSV of every table, plus every uploaded document) with one click from Settings. After cancellation your tenant is retained read-only for 30 days, then deleted.",
  },
];

function PricingMatrix() {
  const rows: { label: string; starter: string; growth: string; professional: string; enterprise: string }[] = [
    { label: "Seats", starter: "3", growth: "10", professional: "25", enterprise: "Unlimited" },
    { label: "Storage", starter: "5 GB", growth: "25 GB", professional: "100 GB", enterprise: "Unlimited" },
    { label: "AI chat credits / month", starter: "500", growth: "3,000", professional: "10,000", enterprise: "Unlimited" },
    { label: "Deal flow pipeline", starter: "✓", growth: "✓", professional: "✓", enterprise: "✓" },
    { label: "Portfolio tracking", starter: "✓", growth: "✓", professional: "✓", enterprise: "✓" },
    { label: "Pipeline analytics", starter: "✓", growth: "✓", professional: "✓", enterprise: "✓" },
    { label: "Fund ledger", starter: "—", growth: "✓", professional: "✓", enterprise: "✓" },
    { label: "Legal workflows / SHA grid", starter: "—", growth: "✓", professional: "✓", enterprise: "✓" },
    { label: "AI chat on company data", starter: "—", growth: "✓", professional: "✓", enterprise: "✓" },
    { label: "Gmail / Calendar integration", starter: "—", growth: "—", professional: "✓", enterprise: "✓" },
    { label: "WhatsApp inbound", starter: "—", growth: "—", professional: "✓", enterprise: "✓" },
    { label: "Audit log viewer", starter: "—", growth: "—", professional: "✓", enterprise: "✓" },
    { label: "API access", starter: "—", growth: "—", professional: "✓", enterprise: "✓" },
    { label: "SSO (SAML / OIDC)", starter: "—", growth: "—", professional: "—", enterprise: "✓" },
    { label: "White-label option", starter: "—", growth: "—", professional: "—", enterprise: "✓" },
    { label: "Dedicated onboarding", starter: "—", growth: "—", professional: "—", enterprise: "✓" },
    { label: "SLA", starter: "—", growth: "—", professional: "—", enterprise: "99.9%" },
    { label: "Support", starter: "Email", growth: "Email", professional: "Priority", enterprise: "Dedicated CSM" },
  ];
  return (
    <div style={{ overflow: "auto" }}>
      <table style={{ width: "100%", minWidth: 800, borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr style={{ borderBottom: "1px solid var(--c-border-strong)" }}>
            <th style={th()}>Feature</th>
            <th style={th()}>Starter</th>
            <th style={th()}>Growth</th>
            <th style={th()}>Professional</th>
            <th style={th()}>Enterprise</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} style={{ borderBottom: "1px solid var(--c-border)" }}>
              <td style={td("left")}>{r.label}</td>
              <td style={td()}>{r.starter}</td>
              <td style={td()}>{r.growth}</td>
              <td style={td()}>{r.professional}</td>
              <td style={td()}>{r.enterprise}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function th(): React.CSSProperties {
  return { textAlign: "left", padding: "12px 16px", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--c-fg-subtle)", fontWeight: 500 };
}
function td(align: "left" | "center" = "center"): React.CSSProperties {
  return { padding: "14px 16px", textAlign: align, color: "var(--c-fg)" };
}
