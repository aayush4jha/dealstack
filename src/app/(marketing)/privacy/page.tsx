import type { Metadata } from "next";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <section>
      <div className="container max-w-wide mx-auto" style={{ padding: "64px 0" }}>
        <span className="pill">Legal</span>
        <h1 className="display" style={{ fontSize: "clamp(40px, 6vw, 60px)", marginTop: 20, marginBottom: 20 }}>
          Privacy Policy
        </h1>
        <p className="text-subtle" style={{ fontSize: 14 }}>Last updated: January 2026</p>

        <div style={{ marginTop: 32, color: "var(--c-fg-muted)", fontSize: 15, lineHeight: 1.7, display: "flex", flexDirection: "column", gap: 24 }}>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>1. Who we are</h3>
            <p>{brand.legalName} (&ldquo;{brand.name}&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) operates the software available at <a href={brand.marketingUrl}>{brand.marketingUrl}</a> and at <a href={brand.appUrl}>{brand.appUrl}</a>.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>2. What we collect</h3>
            <p>We collect only what the service needs:</p>
            <ul>
              <li><b>Account data</b> — your email, name, avatar from Google at sign-in.</li>
              <li><b>Workspace data</b> — the deals, portfolio records, documents, emails, and other content you add to your {brand.name} workspace.</li>
              <li><b>Usage data</b> — standard web logs (IP, user-agent, timestamps) and product events used to improve reliability.</li>
              <li><b>Payment data</b> — handled by Razorpay (India) and Stripe (international); we store only the billing contact and a provider-side customer id, never your card.</li>
            </ul>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>3. How we use it</h3>
            <p>To operate the service, enforce access controls, bill correctly, and respond to your requests. We do not sell personal data. We do not use your workspace content to train AI models.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>4. Where we store it</h3>
            <p>Our primary database is Supabase (Postgres), region <code>ap-south-1</code> (Mumbai). Transactional email is sent via Resend. Enterprise plans can request other regions.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>5. Who else sees it</h3>
            <ul>
              <li>Your teammates with the permissions you grant.</li>
              <li>Sub-processors: Supabase (hosting), Vercel (compute), Google (OAuth + email sending), Razorpay, Stripe, Resend.</li>
              <li>Nobody else, unless the law compels us (we will push back and notify you where legally permitted).</li>
            </ul>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>6. Your rights</h3>
            <p>You can access, export, correct or delete your data at any time. One-click export is in Settings. For DPDP, GDPR or CCPA requests, email <a href={`mailto:privacy@dealstack.in`}>privacy@dealstack.in</a>.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>7. Retention</h3>
            <p>Active workspaces: as long as the subscription is active. On cancellation: 30 days read-only, then permanent deletion with email confirmation. Audit logs: 2 years. Backups: 30 days.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>8. Children</h3>
            <p>{brand.name} is a business tool and is not intended for anyone under 18.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>9. Changes</h3>
            <p>When we change this policy materially we will email every workspace owner at least 30 days in advance.</p>
          </section>
          <section>
            <h3 style={{ fontSize: 18, color: "var(--c-fg)", marginBottom: 8 }}>10. Contact</h3>
            <p><a href={`mailto:privacy@dealstack.in`}>privacy@dealstack.in</a></p>
          </section>
        </div>
      </div>
    </section>
  );
}
