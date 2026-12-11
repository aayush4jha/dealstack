import type { Metadata } from "next";
import { Section } from "@/components/marketing/Section";
import Link from "next/link";

export const metadata: Metadata = { title: "Resources" };

export default function ResourcesPage() {
  return (
    <>
      <section style={{ paddingTop: 72, paddingBottom: 32 }}>
        <div className="container text-center max-w-wide mx-auto">
          <span className="pill">Resources</span>
          <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 60px)", marginTop: 20, marginBottom: 20 }}>
            Writing for funds that want to run themselves better.
          </h1>
          <p className="text-muted" style={{ fontSize: 18 }}>
            The first posts land in Q1 2027. Until then, the fastest way to see what we think is still a live demo.
          </p>
        </div>
      </section>

      <Section>
        <div className="grid grid-3">
          <ResourceCard
            tag="Guide"
            title="How to measure pipeline velocity without annoying your analysts"
            date="Coming soon"
          />
          <ResourceCard
            tag="Playbook"
            title="A 30-minute SHA audit for any portfolio"
            date="Coming soon"
          />
          <ResourceCard
            tag="Case study"
            title="One fund, two spreadsheets, zero drift — the first 90 days"
            date="Coming soon"
          />
        </div>
      </Section>

      <Section bg="subtle">
        <div className="text-center">
          <p className="text-muted">Want to be notified when we publish?</p>
          <Link href="/contact" className="btn btn-secondary" style={{ marginTop: 16 }}>
            Email us
          </Link>
        </div>
      </Section>
    </>
  );
}

function ResourceCard({ tag, title, date }: { tag: string; title: string; date: string }) {
  return (
    <div className="card" style={{ padding: 24, opacity: 0.6 }}>
      <span className="pill" style={{ marginBottom: 12 }}>{tag}</span>
      <h3 style={{ fontSize: 17, marginBottom: 12, lineHeight: 1.3 }}>{title}</h3>
      <div className="text-subtle" style={{ fontSize: 12 }}>{date}</div>
    </div>
  );
}
