import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/marketing/Section";

export const metadata: Metadata = { title: "Product" };

export default function ProductPage() {
  return (
    <>
      <section style={{ paddingTop: 72, paddingBottom: 48 }}>
        <div className="container text-center max-w-wide mx-auto">
          <span className="pill">Product</span>
          <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 64px)", marginTop: 20, marginBottom: 20 }}>
            One system for the whole investment lifecycle.
          </h1>
          <p className="text-muted" style={{ fontSize: 18 }}>
            Not a bundle of integrations. Not a dashboard stitched to a Google Sheet.
            One schema, one permission model, one audit trail &mdash; from the pitch that lands
            Monday to the exit that wires Thursday.
          </p>
        </div>
      </section>

      {PRODUCT_SECTIONS.map((s, i) => (
        <Section
          key={s.name}
          bg={i % 2 ? "subtle" : undefined}
          eyebrow={s.eyebrow}
          align="left"
          title={s.title}
          lede={s.lede}
        >
          <div className="grid grid-2" style={{ alignItems: "center" }}>
            <div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
                {s.points.map((p) => (
                  <li key={p} style={{ display: "flex", gap: 10, fontSize: 15, color: "var(--c-fg-muted)" }}>
                    <span style={{ color: "var(--c-accent)" }}>&#8226;</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              {s.cta && (
                <Link href={s.cta.href} className="btn btn-secondary" style={{ marginTop: 24 }}>
                  {s.cta.label}
                </Link>
              )}
            </div>
            <div style={{
              border: "1px solid var(--c-border)",
              borderRadius: 12,
              padding: 32,
              background: "var(--c-surface)",
              minHeight: 260,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--c-fg-subtle)",
              fontSize: 13,
            }}>
              Screenshot: {s.name}
            </div>
          </div>
        </Section>
      ))}

      <Section>
        <div className="text-center" style={{ padding: "48px 0" }}>
          <h2 className="display">See the whole product on your own data.</h2>
          <p className="text-muted max-w-prose mx-auto" style={{ marginTop: 16, marginBottom: 24 }}>
            30-minute walkthrough. No slides. We open your inbox.
          </p>
          <Link href="/demo" className="btn btn-primary btn-lg">Book a demo</Link>
        </div>
      </Section>
    </>
  );
}

const PRODUCT_SECTIONS: {
  name: string; eyebrow: string; title: React.ReactNode; lede: React.ReactNode;
  points: string[]; cta?: { href: string; label: string };
}[] = [
  {
    name: "Deal Flow",
    eyebrow: "Deal flow",
    title: <>Inbox in. Board out.</>,
    lede: "Pitches arrive by email, WhatsApp or a public pitch form. We parse the deck, dedupe the company, and drop it on your board in the stage you choose.",
    points: [
      "Custom stages per fund, renamed any time.",
      "Automatic dedupe across founder email, company domain and legal name.",
      "A rejection flow that asks why — so pipeline analytics knows.",
      "A public pitch-form link per fund that writes directly to your board.",
      "Keyboard-first navigation. Nothing takes more than one click.",
    ],
    cta: { href: "/features#dealflow", label: "See all deal-flow features" },
  },
  {
    name: "Portfolio",
    eyebrow: "Portfolio",
    title: <>One source of truth for every holding.</>,
    lede: "Entry valuation, ownership, latest valuation, exits, and debt schedules in one place — reflected across every view and report.",
    points: [
      "Investment vehicles, instruments, syndicates, co-investor ledgers.",
      "Debt schedules with interest accruals and conversion triggers.",
      "Portfolio health signals from the companies' own disclosures.",
      "Share-grid + total-shares reconciliation with SHA source documents.",
      "Exits logged against entry so IRR and TVPI compute without a spreadsheet.",
    ],
    cta: { href: "/features#portfolio", label: "See all portfolio features" },
  },
  {
    name: "Fund",
    eyebrow: "Fund operations",
    title: <>The fund ledger your LPs expect.</>,
    lede: "LP commitments, capital calls, drawdowns, distributions. Multi-fund managers get a fund tracker sync so each fund's P&L stays honest.",
    points: [
      "Fund-level permissions distinct from pipeline permissions.",
      "Capital call and drawdown events linked to invested rounds.",
      "Fund tracker sync keeps fund-of-funds reporting consistent.",
      "Multi-fund support out of the box — not a bolt-on module.",
    ],
    cta: { href: "/features#fund", label: "See all fund features" },
  },
  {
    name: "Legal",
    eyebrow: "Legal & SHA",
    title: <>Your lawyer's redlines, next to the company.</>,
    lede: "SHA grid, legal tracker, document versioning. Nothing lives in a lost email chain.",
    points: [
      "SHA grid with clause-by-clause comparison across companies.",
      "Legal tracker with expiry alerts for SAFEs, SHAs, side letters.",
      "Version history on every document — who changed what and when.",
      "Legal import for bulk ingestion of past docs.",
    ],
    cta: { href: "/features#legal", label: "See all legal features" },
  },
  {
    name: "AI",
    eyebrow: "AI",
    title: <>AI that reads only your data.</>,
    lede: "Chat on your deals, portfolio, legal and email — grounded in rows you've authorized, never on the public internet.",
    points: [
      "Every answer links to the row or document it came from.",
      "Respects per-user permissions — the AI will not surface rows a user cannot read.",
      "Deck-report automation: a one-pager on every deck ingested.",
      "Reply drafting that reads the company's history before writing.",
    ],
    cta: { href: "/features#ai", label: "See all AI features" },
  },
];
