import { Resend } from "resend";
import { brand } from "@/lib/brand";

const apiKey = process.env.RESEND_API_KEY;
const client = apiKey ? new Resend(apiKey) : null;

export interface EmailMessage {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
}

/**
 * Send a transactional email. Returns `{ ok: true }` in dev when
 * RESEND_API_KEY is not set so forms don't fail in local dev; the console
 * gets a preview instead.
 */
export async function sendEmail(msg: EmailMessage): Promise<{ ok: true } | { ok: false; error: string }> {
  const from = process.env.EMAIL_FROM ?? `${brand.name} <no-reply@dealstack.in>`;

  if (!client) {
    console.log(`\n────── sendEmail (dev, no RESEND_API_KEY) ──────`);
    console.log(`From: ${from}`);
    console.log(`To: ${Array.isArray(msg.to) ? msg.to.join(", ") : msg.to}`);
    console.log(`Subject: ${msg.subject}`);
    console.log(`\n${msg.text ?? stripHtml(msg.html)}`);
    console.log(`──────────────────────────────────────────────\n`);
    return { ok: true };
  }

  try {
    const res = await client.emails.send({
      from,
      to: msg.to,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      replyTo: msg.replyTo,
      cc: msg.cc,
      bcc: msg.bcc,
    });
    if (res.error) return { ok: false, error: res.error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "send failed" };
  }
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/\s+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
