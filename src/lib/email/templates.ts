import { brand } from "@/lib/brand";

/**
 * Transactional email templates. One wrapper, light styling, no clever
 * CSS — rendered by every major client.
 *
 * Every function returns { subject, html, text } so callers can send
 * both a text and an HTML part. Each call-site passes the recipient.
 */

function wrap(body: string, preheader = ""): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${brand.name}</title></head>
<body style="margin:0;padding:0;background:#fafaf7;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;color:#0f0f0e;line-height:1.55;">
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${preheader}</div>` : ""}
<table width="100%" cellpadding="0" cellspacing="0" style="background:#fafaf7;padding:40px 20px;">
  <tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #e7e5de;border-radius:12px;">
      <tr><td style="padding:32px 32px 0;">
        <div style="font-family:Georgia,serif;font-size:22px;letter-spacing:-0.02em;">${brand.name}</div>
      </td></tr>
      <tr><td style="padding:24px 32px 32px;color:#4a4a44;font-size:15px;">${body}</td></tr>
      <tr><td style="padding:0 32px 32px;font-size:12px;color:#8a8880;border-top:1px solid #e7e5de;padding-top:20px;">
        ${brand.legalName} &middot; <a href="${brand.marketingUrl}" style="color:#8a8880;">${brand.marketingUrl.replace(/https?:\/\//, "")}</a>
      </td></tr>
    </table>
  </td></tr>
</table></body></html>`;
}

function cta(href: string, label: string): string {
  return `<p><a href="${href}" style="display:inline-block;background:#1a3f2e;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:500;">${label}</a></p>`;
}

function escape(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

function textOf(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

// ─── demo ──────────────────────────────────────────────────

export function demoRequestCustomer({ name }: { name: string }) {
  const calendly = process.env.NEXT_PUBLIC_CALENDLY_URL ?? `${brand.marketingUrl}/demo`;
  const html = wrap(`
    <p>Hi ${escape(name)},</p>
    <p>Thanks for asking for a demo of ${brand.name}. One of us will reply within one business day to confirm a time.</p>
    <p>If you'd like to pick a slot yourself in the meantime:</p>
    ${cta(calendly, "Pick a time")}
    <p>— The ${brand.name} team</p>
  `, `Your demo request for ${brand.name}.`);
  return { subject: `We got your request — ${brand.name}`, html, text: textOf(html) };
}

export function demoRequestInternal(req: {
  name: string; work_email: string; phone?: string; company?: string;
  org_type?: string; team_size?: string; modules_of_interest?: string[];
  current_software?: string; additional_requirements?: string;
}) {
  const field = (label: string, v?: string | string[]) =>
    v ? `<tr><td style="padding:6px 12px 6px 0;color:#7a7a73;font-size:13px;">${label}</td><td style="padding:6px 0;font-size:14px;">${escape(Array.isArray(v) ? v.join(", ") : v)}</td></tr>` : "";
  const html = wrap(`
    <p><strong>New demo request</strong> from <a href="mailto:${escape(req.work_email)}">${escape(req.work_email)}</a></p>
    <table cellpadding="0" cellspacing="0" style="margin-top:12px;">
      ${field("Name", req.name)}
      ${field("Email", req.work_email)}
      ${field("Phone", req.phone)}
      ${field("Company", req.company)}
      ${field("Org type", req.org_type)}
      ${field("Team size", req.team_size)}
      ${field("Modules", req.modules_of_interest)}
      ${field("Current software", req.current_software)}
      ${field("Additional", req.additional_requirements)}
    </table>
  `, `New demo request from ${req.work_email}.`);
  return { subject: `New demo request — ${req.company ?? req.name}`, html, text: textOf(html) };
}

// ─── signup / org / team ───────────────────────────────────

export function welcomeOwner({ name, orgName }: { name: string; orgName: string }) {
  const html = wrap(`
    <p>Hi ${escape(name)},</p>
    <p>${escape(orgName)} is live on ${brand.name}. Your 14-day trial is active.</p>
    ${cta(brand.appUrl, "Open your workspace")}
    <p>First steps that make the trial useful:</p>
    <ul>
      <li>Connect Gmail so pitches land on your board automatically.</li>
      <li>Invite one teammate — collaboration is where the product sings.</li>
      <li>Import a past company and watch it flow into portfolio.</li>
    </ul>
    <p>Reply to this email if anything is confusing. A real person reads it.</p>
    <p>— The ${brand.name} team</p>
  `, `Welcome to ${brand.name}.`);
  return { subject: `Welcome to ${brand.name}`, html, text: textOf(html) };
}

export function teamInvite({ inviter, orgName }: { inviter: string; orgName: string }) {
  const login = `${brand.marketingUrl}/login`;
  const html = wrap(`
    <p>${escape(inviter)} invited you to <strong>${escape(orgName)}</strong> on ${brand.name}.</p>
    <p>Sign in with the Google account at this email address and you'll land inside the workspace.</p>
    ${cta(login, "Accept invite")}
  `, `${inviter} invited you to ${orgName}.`);
  return { subject: `${inviter} invited you to ${orgName}`, html, text: textOf(html) };
}

// ─── trial / renewal / billing ────────────────────────────

export function trialEndingSoon({ orgName, daysLeft }: { orgName: string; daysLeft: number }) {
  const html = wrap(`
    <p>Your ${brand.name} trial for <strong>${escape(orgName)}</strong> ends in <strong>${daysLeft} day${daysLeft === 1 ? "" : "s"}</strong>.</p>
    <p>Keep everything running by picking a plan now.</p>
    ${cta(`${brand.marketingUrl}/settings/billing`, "Choose a plan")}
    <p>Nothing will auto-charge — the trial expires without picking up. Your data is kept for 30 days read-only in case you decide later.</p>
  `, `Trial ends in ${daysLeft} day${daysLeft === 1 ? "" : "s"}.`);
  return { subject: `Trial ending in ${daysLeft} day${daysLeft === 1 ? "" : "s"} — ${brand.name}`, html, text: textOf(html) };
}

export function trialExpired({ orgName }: { orgName: string }) {
  const html = wrap(`
    <p>The 14-day trial for <strong>${escape(orgName)}</strong> has ended.</p>
    <p>Your data is kept read-only for 30 days. Pick a plan any time to keep going.</p>
    ${cta(`${brand.marketingUrl}/settings/billing`, "Pick a plan")}
  `, `Your trial has ended.`);
  return { subject: `Trial ended — ${brand.name}`, html, text: textOf(html) };
}

export function subscriptionActivated({ orgName, planName }: { orgName: string; planName: string }) {
  const html = wrap(`
    <p>Your <strong>${escape(planName)}</strong> subscription for <strong>${escape(orgName)}</strong> is active.</p>
    <p>You can change plans or cancel any time from Settings → Billing.</p>
    ${cta(brand.appUrl, "Open workspace")}
  `, `Subscription active.`);
  return { subject: `Subscription active — ${brand.name}`, html, text: textOf(html) };
}

export function paymentFailed({ orgName }: { orgName: string }) {
  const html = wrap(`
    <p>Your latest payment for <strong>${escape(orgName)}</strong> on ${brand.name} failed.</p>
    <p>We'll retry over the next 3 days. If it keeps failing, your workspace moves to read-only. Updating your payment method now avoids that.</p>
    ${cta(`${brand.marketingUrl}/settings/billing`, "Update payment method")}
  `, `Payment failed.`);
  return { subject: `Payment failed — ${brand.name}`, html, text: textOf(html) };
}

export function invoicePaid({ orgName, amount, currency, invoiceNumber, pdfUrl }: {
  orgName: string; amount: number; currency: string; invoiceNumber: string | null; pdfUrl: string | null;
}) {
  const formatted = currency === "INR"
    ? `₹${amount.toLocaleString("en-IN")}`
    : `$${amount.toLocaleString("en-US")}`;
  const html = wrap(`
    <p>Payment received: <strong>${formatted}</strong> for <strong>${escape(orgName)}</strong>.</p>
    <p>Invoice ${invoiceNumber ? `#${escape(invoiceNumber)}` : ""} is attached below.</p>
    ${pdfUrl ? cta(pdfUrl, "Download invoice") : ""}
  `, `Payment received.`);
  return { subject: `Payment received — ${brand.name}`, html, text: textOf(html) };
}

export function subscriptionCancelled({ orgName, periodEnd }: { orgName: string; periodEnd: string | null }) {
  const html = wrap(`
    <p>Your ${brand.name} subscription for <strong>${escape(orgName)}</strong> has been cancelled.</p>
    <p>You'll keep access until <strong>${periodEnd ? new Date(periodEnd).toLocaleDateString() : "the end of the current period"}</strong>.</p>
    <p>After that, your workspace stays read-only for 30 days so you can export, then it's permanently deleted.</p>
  `, `Subscription cancelled.`);
  return { subject: `Subscription cancelled — ${brand.name}`, html, text: textOf(html) };
}

export function subscriptionUpgraded({ orgName, newPlan }: { orgName: string; newPlan: string }) {
  const html = wrap(`
    <p>You've upgraded <strong>${escape(orgName)}</strong> to <strong>${escape(newPlan)}</strong>. Nice.</p>
    <p>Prorated charges apply against the current cycle. Full plan benefits are already available in your workspace.</p>
    ${cta(brand.appUrl, "Open workspace")}
  `, `Plan upgraded.`);
  return { subject: `Plan upgraded to ${newPlan} — ${brand.name}`, html, text: textOf(html) };
}

export function subscriptionRenewing({ orgName, renewDate, amount, currency }: {
  orgName: string; renewDate: string; amount: number; currency: string;
}) {
  const formatted = currency === "INR"
    ? `₹${amount.toLocaleString("en-IN")}`
    : `$${amount.toLocaleString("en-US")}`;
  const html = wrap(`
    <p>Heads up — your ${brand.name} subscription for <strong>${escape(orgName)}</strong> renews on <strong>${new Date(renewDate).toLocaleDateString()}</strong> for <strong>${formatted}</strong>.</p>
    <p>Change plan or cancel any time before then from Settings → Billing.</p>
    ${cta(`${brand.marketingUrl}/settings/billing`, "Manage billing")}
  `, `Renewing on ${new Date(renewDate).toLocaleDateString()}.`);
  return { subject: `Renewing on ${new Date(renewDate).toLocaleDateString()} — ${brand.name}`, html, text: textOf(html) };
}

// ─── contact / support ────────────────────────────────────

export function contactReceived({ name }: { name: string }) {
  const html = wrap(`
    <p>Hi ${escape(name)},</p>
    <p>Thanks for writing. A real person will reply within one business day.</p>
    <p>— The ${brand.name} team</p>
  `, `Got your message.`);
  return { subject: `Got your message — ${brand.name}`, html, text: textOf(html) };
}

// ─── auth ─────────────────────────────────────────────────

/**
 * Supabase handles email verification + password reset mail by default
 * through its own SMTP. If we later point Supabase at Resend as its
 * SMTP provider, the templates can live in Supabase's own dashboard.
 * We keep standalone versions here only for the brand-swapped flows
 * (e.g. magic-link to a specific org invite).
 */
export function magicLink({ url }: { url: string }) {
  const html = wrap(`
    <p>Sign in to ${brand.name} with this one-time link. It expires in 15 minutes.</p>
    ${cta(url, "Sign in")}
    <p style="font-size:12px;color:#8a8880;">If you didn't ask for this, ignore the email — nothing happens unless you click the link.</p>
  `, `Your sign-in link.`);
  return { subject: `Your ${brand.name} sign-in link`, html, text: `Sign in at ${url}` };
}
