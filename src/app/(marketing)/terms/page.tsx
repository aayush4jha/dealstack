import type { Metadata } from "next";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <section>
      <div className="container max-w-wide mx-auto" style={{ padding: "64px 0" }}>
        <span className="pill">Legal</span>
        <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 60px)", marginTop: 20, marginBottom: 20 }}>
          Terms of Service
        </h1>
        <p className="text-subtle" style={{ fontSize: 14 }}>Last updated: January 2026</p>

        <div style={{ marginTop: 32, color: "var(--c-fg-muted)", fontSize: 15, lineHeight: 1.7, display: "flex", flexDirection: "column", gap: 24 }}>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>1. Agreement</h3>
            <p>These terms are an agreement between you and {brand.legalName} (&ldquo;{brand.name}&rdquo;, &ldquo;we&rdquo;). By using the service you accept them. If you don&apos;t, don&apos;t use it.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>2. Your workspace</h3>
            <p>You own the content you put into your workspace. You grant us the right to store, process and serve it back to you. You are responsible for inviting the right people and setting the right permissions.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>3. Acceptable use</h3>
            <p>Don&apos;t use {brand.name} to violate laws, infringe rights, or to send spam. Don&apos;t try to break the service or access data that isn&apos;t yours. Don&apos;t load illegal content (CSAM, incitement, etc.) We&apos;ll suspend workspaces that do.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>4. Billing</h3>
            <p>Monthly plans auto-renew until cancelled. Annual plans are paid upfront and are non-refundable for the current term. Prices exclude taxes; GST is added at invoice time for Indian customers. You can downgrade or cancel from Settings.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>5. Trial</h3>
            <p>The 14-day trial requires no card. At its end we ask you to pick a plan. If you don&apos;t, your workspace becomes read-only for 30 days and then is deleted.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>6. Service availability</h3>
            <p>We aim for 99.5% uptime on paid plans. Enterprise plans get an SLA with written remedies. Scheduled maintenance is announced in advance.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>7. Confidentiality</h3>
            <p>We will not disclose your workspace content except as required by law or as described in the Privacy Policy. We will notify you of any legal process directed at your workspace where permitted.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>8. Warranties & liability</h3>
            <p>We provide the service &ldquo;as is&rdquo;. Our aggregate liability for any claim is capped at the fees you paid us in the twelve months before the claim arose. We are not liable for indirect, incidental, special or consequential damages.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>9. Termination</h3>
            <p>You can cancel any time from Settings. We can suspend or terminate accounts that violate these terms with notice where practicable. Upon termination, the data-retention rules in §7 of the Privacy Policy apply.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>10. Governing law</h3>
            <p>Mumbai, India. Disputes go to the courts of Mumbai. Nothing here waives mandatory consumer protection in your jurisdiction.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>11. Contact</h3>
            <p><a href={`mailto:legal@dealstack.in`}>legal@dealstack.in</a></p>
          </section>
        </div>
      </div>
    </section>
  );
}
