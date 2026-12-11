import type { Metadata } from "next";
import { Section } from "@/components/marketing/Section";
import { brand } from "@/lib/brand";
import ContactForm from "@/components/marketing/ContactForm";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <section style={{ paddingTop: 72, paddingBottom: 48 }}>
        <div className="container max-w-wide mx-auto text-center">
          <span className="pill">Contact</span>
          <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 60px)", marginTop: 20, marginBottom: 20 }}>
            A real person will reply.
          </h1>
          <p className="text-muted" style={{ fontSize: 18 }}>
            For product questions: book a demo. For anything else, use the form below or reach us directly.
          </p>
        </div>
      </section>

      <Section>
        <div className="grid grid-2" style={{ gap: 48 }}>
          <div>
            <h3 style={{ fontSize: 20, marginBottom: 20 }}>Reach us directly</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <ContactItem label="Sales" email={brand.salesEmail} />
              <ContactItem label="Support" email={brand.supportEmail} />
              <ContactItem label="Security" email={`security@${brand.marketingUrl.replace(/https?:\/\//, "")}`} />
            </div>
          </div>
          <ContactForm />
        </div>
      </Section>
    </>
  );
}

function ContactItem({ label, email }: { label: string; email: string }) {
  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: 4 }}>{label}</div>
      <a href={`mailto:${email}`} style={{ fontSize: 16 }}>{email}</a>
    </div>
  );
}
