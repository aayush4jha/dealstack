import type { Metadata } from "next";
import Link from "next/link";
import { Section, FeatureCard } from "@/components/marketing/Section";
import {
  Inbox, Filter, GitBranch, Wallet, LineChart, Scale, FileText,
  Sparkles, MessageCircle, BarChart4, Users, LockKeyhole, Search,
  Clock, Mail, Phone, Shield, ListTree, Database, Download, Bell,
} from "lucide-react";

export const metadata: Metadata = { title: "Features" };

type Group = { id: string; name: string; features: { icon: React.ReactNode; title: string; body: string }[] };

const GROUPS: Group[] = [
  {
    id: "dealflow",
    name: "Deal flow",
    features: [
      { icon: <Inbox size={22} strokeWidth={1.5} />, title: "Email ingestion",         body: "Pitches arrive by Gmail, get parsed, deduped, and land on your board in the stage you pick." },
      { icon: <Filter size={22} strokeWidth={1.5} />, title: "Custom stages",          body: "Rename stages per fund. Hide built-in options. Columns reflect your process, not ours." },
      { icon: <GitBranch size={22} strokeWidth={1.5} />, title: "Rejection flow",      body: "Every pass is captured with a reason and sub-reason. Analytics learns from it." },
      { icon: <Search size={22} strokeWidth={1.5} />, title: "Dedupe",                 body: "Across founder email, company domain, and legal name. New introductions find existing records automatically." },
      { icon: <Mail size={22} strokeWidth={1.5} />, title: "Pitch form (public)",      body: "A link per fund that writes straight to the board. Pre-fills India city lists and sector enums." },
      { icon: <Phone size={22} strokeWidth={1.5} />, title: "WhatsApp inbound",        body: "Founders can send a pitch from WhatsApp. It arrives on the board like any other introduction." },
    ],
  },
  {
    id: "portfolio",
    name: "Portfolio",
    features: [
      { icon: <Wallet size={22} strokeWidth={1.5} />, title: "Investments & ownership", body: "Entry valuation, pre/post money, ownership, latest valuation, exits — one row per company, consistent everywhere." },
      { icon: <ListTree size={22} strokeWidth={1.5} />, title: "Share grid",            body: "Reconcile cap-table rows against the SHA. Spot drift before your auditor does." },
      { icon: <LineChart size={22} strokeWidth={1.5} />, title: "Portfolio health",     body: "Signals from company disclosures, cash runway inputs, and milestone tracking." },
      { icon: <Clock size={22} strokeWidth={1.5} />, title: "Debt schedules",            body: "Interest accrual, convertible triggers, maturity reminders. Wired to the investment record." },
    ],
  },
  {
    id: "fund",
    name: "Fund operations",
    features: [
      { icon: <Database size={22} strokeWidth={1.5} />, title: "Fund ledger",            body: "LP commitments, capital calls, drawdowns, distributions. One ledger per fund." },
      { icon: <Users size={22} strokeWidth={1.5} />, title: "Multi-fund",                body: "Run multiple funds side by side with distinct permissions, LPs, and reporting." },
      { icon: <BarChart4 size={22} strokeWidth={1.5} />, title: "Fund tracker sync",     body: "Keeps fund-of-funds and upstream trackers in step without manual export." },
    ],
  },
  {
    id: "legal",
    name: "Legal & SHA",
    features: [
      { icon: <Scale size={22} strokeWidth={1.5} />, title: "SHA grid",                  body: "Clause-level comparison across every company in your portfolio." },
      { icon: <FileText size={22} strokeWidth={1.5} />, title: "Legal tracker",          body: "Expiry alerts for SAFEs, SHAs, side letters, and warranty windows." },
      { icon: <GitBranch size={22} strokeWidth={1.5} />, title: "Version history",       body: "Every document change, who made it, and when. One click to restore any version." },
      { icon: <Download size={22} strokeWidth={1.5} />, title: "Legal import",           body: "Bulk ingest past documents from a folder into the right company record." },
    ],
  },
  {
    id: "ai",
    name: "AI",
    features: [
      { icon: <Sparkles size={22} strokeWidth={1.5} />, title: "Grounded chat",          body: "Ask about your deals, portfolio, legal, email. Every answer links back to the row it came from." },
      { icon: <FileText size={22} strokeWidth={1.5} />, title: "Deck-report automation", body: "A one-pager produced for every deck ingested, in your fund's house style." },
      { icon: <MessageCircle size={22} strokeWidth={1.5} />, title: "Reply drafting",    body: "Drafts reads the full company history before writing. Templates per stage." },
      { icon: <Bell size={22} strokeWidth={1.5} />, title: "Signal detection",            body: "Flags portfolio companies whose public signals diverge from their latest board update." },
    ],
  },
  {
    id: "team",
    name: "Team & collaboration",
    features: [
      { icon: <Users size={22} strokeWidth={1.5} />, title: "Page-based permissions",    body: "Permissions are per page, not tied to a role title. Give an analyst the dealflow page without the fund ledger." },
      { icon: <MessageCircle size={22} strokeWidth={1.5} />, title: "Notes & comments",   body: "Notes live on the company. Comments mention teammates. Nothing orphaned in Slack." },
      { icon: <Shield size={22} strokeWidth={1.5} />, title: "Audit log",                 body: "Every access, every edit. Exportable for your SOC 2 auditor." },
      { icon: <LockKeyhole size={22} strokeWidth={1.5} />, title: "Row-level isolation",  body: "Your org's data is partitioned at the database layer — not just by frontend filters." },
    ],
  },
];

export default function FeaturesPage() {
  return (
    <>
      <section style={{ paddingTop: 72, paddingBottom: 32 }}>
        <div className="container text-center max-w-wide mx-auto">
          <span className="pill">Features</span>
          <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 60px)", marginTop: 20, marginBottom: 20 }}>
            Every capability, grouped by the job it does.
          </h1>
          <p className="text-muted" style={{ fontSize: 18 }}>
            Features listed on this page exist in the product today. We do not ship vapourware.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 16, paddingBottom: 32 }}>
        <div className="container" style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
          {GROUPS.map((g) => (
            <Link key={g.id} href={`#${g.id}`} className="pill" style={{ textDecoration: "none" }}>
              {g.name}
            </Link>
          ))}
        </div>
      </section>

      {GROUPS.map((g, i) => (
        <section key={g.id} id={g.id} style={{ padding: "64px 0", background: i % 2 ? "var(--c-bg-subtle)" : undefined }}>
          <div className="container">
            <div style={{ marginBottom: 32 }}>
              <div className="eyebrow">{g.name}</div>
              <h2 className="display">{g.name}</h2>
            </div>
            <div className="grid grid-3">
              {g.features.map((f) => <FeatureCard key={f.title} {...f} />)}
            </div>
          </div>
        </section>
      ))}

      <Section>
        <div className="text-center" style={{ padding: "48px 0" }}>
          <h2 className="display">See the whole product on your own data.</h2>
          <p className="text-muted max-w-prose mx-auto" style={{ marginTop: 16, marginBottom: 24 }}>
            A live walkthrough in 30 minutes.
          </p>
          <Link href="/demo" className="btn btn-primary btn-lg">Book a demo</Link>
        </div>
      </Section>
    </>
  );
}
