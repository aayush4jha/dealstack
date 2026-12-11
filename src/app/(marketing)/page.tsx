import Hero from "@/components/marketing/Hero";
import { Section, FeatureCard } from "@/components/marketing/Section";
import Link from "next/link";
import { brand } from "@/lib/brand";
import {
  Inbox, LineChart, Scale, Wallet, Sparkles,
  ArrowRight, MessageCircle, BarChart4,
} from "lucide-react";

export default function Home() {
  return (
    <>
      <Hero
        eyebrow="Built for the fund that manages every stage itself"
        title={<>The whole deal stack,<br/>in one place.</>}
        subtitle={<>{brand.valueProp} From the pitch that lands in your inbox on Monday to the SHA your lawyer redlines on Friday &mdash; one system.</>}
        primaryCta={{ href: "/demo", label: "Book a demo" }}
        secondaryCta={{ href: "/pricing", label: "See pricing" }}
        footnote={<>14-day free trial &middot; no credit card &middot; cancel any time</>}
      />

      {/* ── Product preview strip ────────────────────────────────── */}
      <section style={{ paddingTop: 0, paddingBottom: 96 }}>
        <div className="container">
          <div style={{
            background: "var(--c-bg-muted)",
            border: "1px solid var(--c-border)",
            borderRadius: 20,
            padding: "clamp(16px, 2vw, 32px)",
            boxShadow: "var(--shadow-lg)",
          }}>
            <div style={{
              background: "var(--c-surface)",
              border: "1px solid var(--c-border)",
              borderRadius: 12,
              overflow: "hidden",
            }}>
              <PipelineMockup />
            </div>
          </div>
          <p className="text-subtle text-center" style={{ fontSize: 13, marginTop: 16, marginBottom: 0 }}>
            The deal flow board, live from your inbox. Stages are yours. Drag updates valuation, ownership, SHA state &mdash; everywhere.
          </p>
        </div>
      </section>

      {/* ── Logo band placeholder ────────────────────────────────── */}
      <section className="section-sm" style={{ borderTop: "1px solid var(--c-border)", borderBottom: "1px solid var(--c-border)", background: "var(--c-bg-subtle)" }}>
        <div className="container text-center">
          <p className="eyebrow" style={{ marginBottom: 20 }}>Trusted by funds across India</p>
          <div style={{ display: "flex", justifyContent: "center", gap: 48, flexWrap: "wrap", opacity: 0.5, color: "var(--c-fg-subtle)", fontSize: 14 }}>
            {/*
              Customer logos go here once consent is signed. Deliberately left
              blank — no fabricated names.
            */}
            <span>Add your fund&apos;s logo</span>
          </div>
        </div>
      </section>

      {/* ── Modules ──────────────────────────────────────────────── */}
      <Section
        eyebrow="One product, every stage"
        title={<>From inbox to exit,<br/><em style={{ color: "var(--c-fg-subtle)" }}>without switching tools.</em></>}
        lede="You should not need seven spreadsheets, a Notion, a Monday, a shared Drive and a Slack channel to run a fund. Everything below is one product."
      >
        <div className="grid grid-3">
          <FeatureCard
            icon={<Inbox size={22} strokeWidth={1.5} />}
            title="Deal flow"
            body="Pitches arrive by email, WhatsApp, or a public pitch form. We parse the deck, dedupe the company, and drop it on your board in the stage you choose."
          />
          <FeatureCard
            icon={<Wallet size={22} strokeWidth={1.5} />}
            title="Portfolio"
            body="Track entry valuation, ownership, latest valuation, exits, and debt schedules in one place. Numbers stay consistent across every view."
          />
          <FeatureCard
            icon={<BarChart4 size={22} strokeWidth={1.5} />}
            title="Fund ledger"
            body="LP commitments, capital calls, drawdowns, distributions. Multi-fund managers get a tracker sync so each fund's P&amp;L stays honest."
          />
          <FeatureCard
            icon={<Scale size={22} strokeWidth={1.5} />}
            title="Legal &amp; SHA"
            body="SHA grid, legal tracker, document versioning. Your lawyer's redlines live beside the company, not in a lost email chain."
          />
          <FeatureCard
            icon={<Sparkles size={22} strokeWidth={1.5} />}
            title="AI chat"
            body="Ask &ldquo;which of our portfolio companies raised in the last 6 months at a lower round?&rdquo; and get an answer grounded in your own data, not the public internet."
          />
          <FeatureCard
            icon={<LineChart size={22} strokeWidth={1.5} />}
            title="Analytics"
            body="Pipeline velocity, rejection reasons, source attribution, time-in-stage. See where the fund is leaking deals without asking anyone to fill a form."
          />
        </div>
      </Section>

      {/* ── How it works ─────────────────────────────────────────── */}
      <Section
        bg="subtle"
        eyebrow="How it works"
        title={<>Your inbox is the top of the funnel.<br/><em style={{ color: "var(--c-fg-subtle)" }}>We take it from there.</em></>}
      >
        <div className="grid grid-3">
          <StepCard
            n={1}
            title="Connect Gmail"
            body="One click. We watch for pitches, parse the deck, and ask your consent before ingesting. You keep the raw email in Gmail &mdash; we only mirror what matters."
          />
          <StepCard
            n={2}
            title="Work your pipeline"
            body="Custom stages, drag between them, write notes that live on the company (not a stage). Rejection flow captures why &mdash; so analytics knows."
          />
          <StepCard
            n={3}
            title="Invest and manage"
            body="On close, the deal becomes a portfolio company with ownership, SHA, and legal workflow. Nothing retyped. Nothing drifts."
          />
        </div>
      </Section>

      {/* ── AI block ─────────────────────────────────────────────── */}
      <Section
        eyebrow="AI that knows your fund"
        title={<>Ask the question.<br/>Get the answer. Grounded.</>}
        lede="Dealstack's AI chat reads your deals, your portfolio, your legal docs, and your email threads — within the permissions you&apos;ve granted. No hallucinated companies. No invented round sizes."
      >
        <div className="grid grid-2" style={{ gap: 24 }}>
          <div className="card">
            <h3 style={{ fontSize: 16, marginBottom: 12 }}>Examples of questions that work</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {[
                "Which founders in our pipeline have raised before?",
                "What&apos;s our average time-to-decision this quarter vs last?",
                "Summarize the latest SHA for Acme Robotics.",
                "Which portfolio companies have SAFEs expiring in the next 90 days?",
                "Show me the deck for the fintech company our associate flagged last week.",
              ].map((q) => (
                <li key={q} style={{ padding: "10px 0", borderTop: "1px solid var(--c-border)", fontSize: 14 }}
                    dangerouslySetInnerHTML={{ __html: `“${q}”` }} />
              ))}
            </ul>
          </div>
          <div className="card" style={{ background: "var(--c-bg-muted)" }}>
            <MessageCircle size={20} strokeWidth={1.5} style={{ color: "var(--c-accent)", marginBottom: 12 }} />
            <h3 style={{ fontSize: 16, marginBottom: 12 }}>How it stays honest</h3>
            <p className="text-muted" style={{ fontSize: 14 }}>
              Every answer links back to the row, document, or email it&apos;s drawn from. If the AI doesn&apos;t know, it says so &mdash; it will not fabricate a round size to look useful.
            </p>
            <p className="text-muted" style={{ fontSize: 14, margin: 0 }}>
              Your data never trains a public model. Chat context stays inside your Supabase tenant.
            </p>
          </div>
        </div>
      </Section>

      {/* ── Why switch ───────────────────────────────────────────── */}
      <Section
        bg="subtle"
        eyebrow="Why funds switch"
        title={<>The real cost of &ldquo;it&apos;s in a spreadsheet.&rdquo;</>}
      >
        <div className="grid grid-3">
          <Compare
            bad="A deck sits in Gmail for three weeks because nobody is formally owning triage."
            good="Pitches land on your board the minute they arrive, assigned by sector rules you write once."
          />
          <Compare
            bad="You find out an SHA expired after the company raised at 3x your round."
            good="Legal tracker warns you a month before &mdash; and surfaces the clause that triggers the warning."
          />
          <Compare
            bad="Your analyst asked for &lsquo;just a quick status on the pipeline&rsquo; and three hours vanished."
            good="One chat question. One table that is actually current. Zero status meetings."
          />
        </div>
      </Section>

      {/* ── Testimonials placeholder ────────────────────────────── */}
      <Section eyebrow="What our customers are saying" title="Coming soon">
        <div className="text-center text-muted max-w-prose mx-auto" style={{ fontSize: 15 }}>
          We won&apos;t fabricate testimonials. Once our early customers choose to go on the record, their words will be here &mdash; and only theirs.
        </div>
      </Section>

      {/* ── Final CTA ───────────────────────────────────────────── */}
      <Section bg="muted">
        <div className="text-center" style={{ padding: "48px 0" }}>
          <h2 className="display" style={{ marginBottom: 20, fontSize: "clamp(36px, 5vw, 56px)" }}>
            See it on your own deal flow.
          </h2>
          <p className="text-muted max-w-prose mx-auto" style={{ fontSize: 18, marginBottom: 28 }}>
            A 30-minute walkthrough with a founder. No slides &mdash; we open your inbox and show you the fund you could be running.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
            <Link href="/demo" className="btn btn-primary btn-lg">Book a demo <ArrowRight size={16} /></Link>
            <Link href="/signup" className="btn btn-secondary btn-lg">Start free trial</Link>
          </div>
        </div>
      </Section>
    </>
  );
}

function StepCard({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="card">
      <div style={{
        width: 32, height: 32, borderRadius: 999,
        background: "var(--c-accent)", color: "var(--c-accent-fg)",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        fontSize: 14, fontWeight: 500, marginBottom: 16,
      }}>{n}</div>
      <h3 style={{ fontSize: 18, marginBottom: 8 }}>{title}</h3>
      <p className="text-muted" style={{ fontSize: 14, margin: 0 }}>{body}</p>
    </div>
  );
}

function Compare({ bad, good }: { bad: string; good: string }) {
  return (
    <div className="card">
      <div style={{ borderLeft: "3px solid var(--c-danger)", paddingLeft: 12, marginBottom: 16, color: "var(--c-fg-muted)", fontSize: 14 }}>
        <strong style={{ color: "var(--c-fg)", fontSize: 13, display: "block", marginBottom: 4 }}>Before Dealstack</strong>
        {bad}
      </div>
      <div style={{ borderLeft: "3px solid var(--c-success)", paddingLeft: 12, color: "var(--c-fg-muted)", fontSize: 14 }}>
        <strong style={{ color: "var(--c-fg)", fontSize: 13, display: "block", marginBottom: 4 }}>With Dealstack</strong>
        {good}
      </div>
    </div>
  );
}

function PipelineMockup() {
  const stages = [
    { name: "Inbound", count: 24, color: "#c6b6f0" },
    { name: "Reviewed", count: 11, color: "#a7cfe8" },
    { name: "Meeting", count: 6,  color: "#c8e6b5" },
    { name: "Diligence", count: 3, color: "#f5d59a" },
    { name: "Term sheet", count: 1, color: "#e8b4b4" },
  ];
  const sampleCards = [
    { stage: 0, co: "Acme Robotics",      sector: "Industrial AI" },
    { stage: 0, co: "Fieldline",          sector: "AgriTech" },
    { stage: 0, co: "Nova Chemicals",     sector: "ClimateTech" },
    { stage: 1, co: "Parcel.io",          sector: "Logistics" },
    { stage: 1, co: "Studio Q",           sector: "DevTools" },
    { stage: 2, co: "Lumen Health",       sector: "HealthTech" },
    { stage: 2, co: "Grove Grocers",      sector: "Commerce" },
    { stage: 3, co: "Meridian Ledger",    sector: "FinTech" },
    { stage: 4, co: "Keystone Networks",  sector: "Infra" },
  ];
  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 4px 16px", borderBottom: "1px solid var(--c-border)" }}>
        <div className="mono" style={{ fontSize: 12, color: "var(--c-fg-subtle)" }}>pipeline · Q4 2026</div>
        <div style={{ flex: 1 }} />
        <span className="pill" style={{ fontSize: 11 }}>Live view</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginTop: 16 }}>
        {stages.map((s, i) => (
          <div key={s.name}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: s.color, display: "inline-block" }} />
              <span style={{ fontSize: 12, fontWeight: 500 }}>{s.name}</span>
              <span style={{ fontSize: 11, color: "var(--c-fg-subtle)", marginLeft: "auto" }}>{s.count}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {sampleCards.filter((c) => c.stage === i).map((c) => (
                <div key={c.co} style={{
                  border: "1px solid var(--c-border)",
                  borderRadius: 8,
                  padding: "10px 12px",
                  background: "var(--c-bg)",
                }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{c.co}</div>
                  <div style={{ fontSize: 11, color: "var(--c-fg-subtle)", marginTop: 2 }}>{c.sector}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
