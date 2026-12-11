import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/marketing/Section";

export const metadata: Metadata = { title: "Solutions" };

type Persona = { id: string; name: string; pitch: string; jobs: string[]; cta?: string };

const PERSONAS: Persona[] = [
  {
    id: "vc-fund",
    name: "Early-stage VC",
    pitch: "Your inbox is the top of your funnel, but your CRM pretends it isn't.",
    jobs: [
      "Capture every pitch the day it arrives, not the Friday you remember to triage.",
      "Reject with a reason so next quarter's analytics tell you what you're missing.",
      "Close a round and have it flow to portfolio, legal and fund ledger — no retyping.",
    ],
  },
  {
    id: "multi-fund",
    name: "Multi-fund managers",
    pitch: "Three funds should not mean three spreadsheets.",
    jobs: [
      "One pipeline, scoped by fund with proper permissions.",
      "Co-investment across funds tracked without double-counting.",
      "Fund-level LP reporting without exporting to Excel first.",
    ],
  },
  {
    id: "family-office",
    name: "Family offices",
    pitch: "Private holdings deserve the same rigour as public ones.",
    jobs: [
      "Combine direct equity, debt, funds-of-funds in one portfolio view.",
      "Legal document vault with expiry alerts for every holding.",
      "Role-based access that respects the family's internal boundaries.",
    ],
  },
  {
    id: "angel-group",
    name: "Angel syndicates",
    pitch: "Your syndicate is a team, not a group chat.",
    jobs: [
      "A shared pipeline that doesn't require every angel to install software.",
      "Deal rooms per company with the SHA, deck and term sheet in one place.",
      "Public pitch form so founders submit directly — no Google Form in the middle.",
    ],
  },
  {
    id: "accelerator",
    name: "Accelerators & incubators",
    pitch: "Cohort chaos doesn't scale beyond batch two.",
    jobs: [
      "Cohorts as tags, companies as rows — never the other way around.",
      "Alumni tracking that doesn't require a second database.",
      "Legal & SHA workflows for your standard SAFE structure.",
    ],
  },
  {
    id: "corporate-vc",
    name: "Corporate VC",
    pitch: "Your parent company's auditor should never be your bottleneck.",
    jobs: [
      "SOC 2-ready audit trail on every change.",
      "SSO (enterprise plan) so your IT keeps control of access.",
      "Export-everything on demand for your corporate reporting cadence.",
    ],
  },
];

export default function SolutionsPage() {
  return (
    <>
      <section style={{ paddingTop: 72, paddingBottom: 48 }}>
        <div className="container text-center max-w-wide mx-auto">
          <span className="pill">Solutions</span>
          <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 60px)", marginTop: 20, marginBottom: 20 }}>
            One product. Six different funds that use it.
          </h1>
          <p className="text-muted" style={{ fontSize: 18 }}>
            Dealstack is configurable at the organization level &mdash; so an early-stage VC and a family office
            can run the same underlying product without stepping on each other.
          </p>
        </div>
      </section>

      <Section>
        <div className="grid grid-2">
          {PERSONAS.map((p) => (
            <div key={p.id} className="card card-hover" style={{ padding: 28 }}>
              <h3 style={{ fontSize: 20, marginBottom: 10 }}>{p.name}</h3>
              <p className="text-muted" style={{ fontSize: 15, marginBottom: 20 }}>{p.pitch}</p>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                {p.jobs.map((j) => (
                  <li key={j} style={{ display: "flex", gap: 10, fontSize: 14, color: "var(--c-fg-muted)" }}>
                    <span style={{ color: "var(--c-accent)" }}>&#8226;</span>
                    <span>{j}</span>
                  </li>
                ))}
              </ul>
              <Link href={`/demo?persona=${p.id}`} className="btn btn-ghost" style={{ marginTop: 24, paddingLeft: 0 }}>
                Book a demo &rarr;
              </Link>
            </div>
          ))}
        </div>
      </Section>

      <Section bg="subtle">
        <div className="text-center" style={{ padding: "16px 0" }}>
          <h2 className="display" style={{ marginBottom: 20 }}>Don&apos;t see your type?</h2>
          <p className="text-muted max-w-prose mx-auto" style={{ marginBottom: 24 }}>
            Dealstack adapts. Tell us how your fund works and we&apos;ll show you the exact configuration.
          </p>
          <Link href="/contact" className="btn btn-primary btn-lg">Contact us</Link>
        </div>
      </Section>
    </>
  );
}
