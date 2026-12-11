import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/marketing/Section";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <>
      <section style={{ paddingTop: 72, paddingBottom: 48 }}>
        <div className="container max-w-wide mx-auto">
          <span className="pill">About</span>
          <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 60px)", marginTop: 20, marginBottom: 20 }}>
            We built the fund-ops software we wished we had.
          </h1>
          <p className="text-muted" style={{ fontSize: 18 }}>
            Dealstack started as internal software for a working venture capital firm. It&apos;s shaped
            by real pipeline chaos: decks lost to overflowing inboxes, SHAs that expired unnoticed,
            and portfolio spreadsheets that drifted from the cap tables they were supposed to mirror.
          </p>
        </div>
      </section>

      <Section>
        <div className="max-w-wide mx-auto">
          <div style={{ fontSize: 18, lineHeight: 1.7, color: "var(--c-fg-muted)", display: "flex", flexDirection: "column", gap: 20 }}>
            <p>
              The core product &mdash; deal flow, portfolio, fund, legal and AI chat &mdash; has been running
              in production at a working fund for over a year. Every feature on this site is grounded in a
              real investment operation, not a product manager&apos;s wishlist.
            </p>
            <p>
              We&apos;re a small team of operators, engineers, and designers based in India. We take
              security seriously because our first customer trusted us with their SHA grid before we wrote
              our second line of code.
            </p>
            <p>
              Our wager: the next ten years of venture in India will be run by funds that can act on their
              own data within the hour, not the week. Dealstack is the operating system for those funds.
            </p>
          </div>
        </div>
      </Section>

      <Section bg="subtle" eyebrow="Our principles" title="What we care about">
        <div className="grid grid-3">
          <Principle title="Honest software" body="If a feature doesn't exist in the product today, it doesn't exist on the marketing site." />
          <Principle title="One system" body="Integrations are a tax on your workflow. We build the whole stack so you don't pay it." />
          <Principle title="Data stays yours" body="Your data lives in your Supabase tenant. It never trains a public model. Export is one click." />
          <Principle title="Respect for the inbox" body="Your email client is already your CRM. We make it work with you, not against you." />
          <Principle title="India-first, globally fluent" body="Built in India, priced in INR, GST-compliant. Equally at home with US dollars." />
          <Principle title="Shipping over slideware" body="We announce features after they ship, not before." />
        </div>
      </Section>

      <Section>
        <div className="text-center" style={{ padding: "16px 0" }}>
          <p className="text-muted">Want to work with us or write about us?</p>
          <div style={{ marginTop: 16 }}>
            <Link href={`mailto:${brand.salesEmail}`} className="btn btn-secondary">Email us</Link>
          </div>
        </div>
      </Section>
    </>
  );
}

function Principle({ title, body }: { title: string; body: string }) {
  return (
    <div className="card">
      <h3 style={{ fontSize: 16, marginBottom: 8 }}>{title}</h3>
      <p className="text-muted" style={{ fontSize: 14, margin: 0 }}>{body}</p>
    </div>
  );
}
