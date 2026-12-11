import type { Metadata } from "next";
import { Section } from "@/components/marketing/Section";

export const metadata: Metadata = { title: "FAQ" };

const FAQ_GROUPS: { name: string; items: { q: string; a: string }[] }[] = [
  {
    name: "Product",
    items: [
      { q: "Is this just a CRM?", a: "No. A CRM tracks conversations with people. Dealstack tracks the lifecycle of an investment — pipeline, portfolio, SHA, legal, fund ledger — with permissions scoped to the way your fund actually works." },
      { q: "Can I use Dealstack without a Gmail account?", a: "Yes. Gmail integration is optional and feeds deal-flow ingestion; everything else works without it." },
      { q: "Does the AI learn from my data?", a: "No. We call a large language model per request, grounded in your rows. Your data never becomes training data." },
      { q: "Can I bring my own LLM?", a: "Enterprise customers can route AI chat through their own provider (OpenAI, Azure OpenAI, or a self-hosted model). Ask us." },
    ],
  },
  {
    name: "Data & Security",
    items: [
      { q: "Where is my data stored?", a: "Supabase Postgres in ap-south-1 (Mumbai) by default. Enterprise plans can request EU or US residency." },
      { q: "Is there row-level isolation between organizations?", a: "Yes — enforced at the database layer with Postgres row-level security, not just by frontend filters. Our isolation tests run in CI." },
      { q: "Can I export everything?", a: "Yes. One click from Settings exports every table to CSV and every uploaded document to a zip." },
      { q: "What happens if we leave?", a: "Your tenant stays read-only for 30 days after cancellation. You can export whenever. After 30 days it is permanently deleted and we send you a confirmation." },
      { q: "Are you SOC 2 or ISO 27001 certified?", a: "We are preparing for SOC 2 Type I in 2026. We will not claim certification before we have it." },
    ],
  },
  {
    name: "Billing",
    items: [
      { q: "Do you charge GST?", a: "Yes — 18% GST on Indian invoices. Provide a GSTIN and we issue a GST-compliant invoice." },
      { q: "Can I pay in USD?", a: "Yes, via Stripe. INR via Razorpay." },
      { q: "Can I pay by bank transfer?", a: "Enterprise plans can pay by NEFT / wire against a PO. Monthly plans must pay by card or UPI." },
      { q: "Is there a free trial?", a: "14 days, no credit card to start." },
    ],
  },
  {
    name: "Onboarding",
    items: [
      { q: "How long does onboarding take?", a: "Most funds go live in 2–3 business days. Importing historical deals and legal documents takes longer — we help." },
      { q: "Do you help migrate from a spreadsheet?", a: "Yes. Growth plan and up includes a one-off migration from a CSV, Airtable, or Notion. Enterprise gets a dedicated onboarder." },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <section style={{ paddingTop: 72, paddingBottom: 32 }}>
        <div className="container text-center max-w-wide mx-auto">
          <span className="pill">FAQ</span>
          <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 60px)", marginTop: 20 }}>
            Questions, answered.
          </h1>
        </div>
      </section>

      {FAQ_GROUPS.map((g) => (
        <Section key={g.name} eyebrow={g.name} align="left" title={g.name}>
          <div className="max-w-wide mx-auto">
            {g.items.map((f) => (
              <details key={f.q} style={{ borderTop: "1px solid var(--c-border)", padding: "20px 0" }}>
                <summary style={{ cursor: "pointer", fontWeight: 500, fontSize: 16 }}>{f.q}</summary>
                <p className="text-muted" style={{ marginTop: 12, fontSize: 15 }}>{f.a}</p>
              </details>
            ))}
          </div>
        </Section>
      ))}
    </>
  );
}
