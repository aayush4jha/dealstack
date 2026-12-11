import { brand } from "@/lib/brand";

/**
 * Simple HTML emails with minimal styling. One template, one wrapper — nothing
 * clever. Resend inlines critical styles; everything else is tolerated by
 * every major client.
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

export function demoRequestCustomer({ name }: { name: string }) {
  return {
    subject: `We got your request — ${brand.name}`,
    html: wrap(`
      <p>Hi ${escape(name)},</p>
      <p>Thanks for asking for a demo of ${brand.name}. One of us will reply within one business day to confirm a time.</p>
      <p>If you'd like to pick a slot yourself in the meantime:</p>
      <p><a href="${process.env.NEXT_PUBLIC_CALENDLY_URL ?? brand.marketingUrl + "/demo"}" style="display:inline-block;background:#1a3f2e;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:500;">Pick a time</a></p>
      <p>— The ${brand.name} team</p>
    `, `Your demo request for ${brand.name}.`),
  };
}

export function demoRequestInternal(req: {
  name: string; work_email: string; phone?: string; company?: string;
  org_type?: string; team_size?: string; modules_of_interest?: string[];
  current_software?: string; additional_requirements?: string;
}) {
  const field = (label: string, v?: string | string[]) =>
    v ? `<tr><td style="padding:6px 12px 6px 0;color:#7a7a73;font-size:13px;">${label}</td><td style="padding:6px 0;font-size:14px;">${escape(Array.isArray(v) ? v.join(", ") : v)}</td></tr>` : "";
  return {
    subject: `New demo request — ${req.company ?? req.name}`,
    html: wrap(`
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
    `, `New demo request from ${req.work_email}.`),
  };
}

export function welcomeOwner({ name, orgName }: { name: string; orgName: string }) {
  return {
    subject: `Welcome to ${brand.name}`,
    html: wrap(`
      <p>Hi ${escape(name)},</p>
      <p>${escape(orgName)} is live on ${brand.name}. You're on the ${process.env.NEXT_PUBLIC_DEFAULT_TRIAL_PLAN ?? "Growth"} trial for the next 14 days — plenty of time to set your pipeline up and bring the team in.</p>
      <p><a href="${brand.appUrl}" style="display:inline-block;background:#1a3f2e;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:500;">Open your workspace</a></p>
      <p>A few first steps that make the trial useful:</p>
      <ul>
        <li>Connect Gmail so pitches land on your board automatically.</li>
        <li>Invite one teammate — collaboration is where the product sings.</li>
        <li>Import a past company and watch it flow into portfolio.</li>
      </ul>
      <p>If anything is confusing, reply to this email. A real person reads it.</p>
      <p>— The ${brand.name} team</p>
    `, `Welcome to ${brand.name}.`),
  };
}

export function contactReceived({ name }: { name: string }) {
  return {
    subject: `Got your message — ${brand.name}`,
    html: wrap(`
      <p>Hi ${escape(name)},</p>
      <p>Thanks for writing. A real person will reply within one business day.</p>
      <p>— The ${brand.name} team</p>
    `, `Got your message.`),
  };
}

function escape(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
