import type { Metadata } from "next";
import { Section } from "@/components/marketing/Section";
import DemoBookingForm from "@/components/marketing/DemoBookingForm";

export const metadata: Metadata = { title: "Book a demo" };

export default function DemoPage() {
  return (
    <>
      <section style={{ paddingTop: 72, paddingBottom: 32 }}>
        <div className="container text-center max-w-wide mx-auto">
          <span className="pill">Book a demo</span>
          <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 60px)", marginTop: 20, marginBottom: 20 }}>
            30 minutes. No slides. Just your pipeline.
          </h1>
          <p className="text-muted" style={{ fontSize: 18 }}>
            A founder walks you through Dealstack on your own data. You decide what to look at.
          </p>
        </div>
      </section>

      <Section>
        <div className="max-w-wide mx-auto">
          <DemoBookingForm />
        </div>
      </Section>
    </>
  );
}
