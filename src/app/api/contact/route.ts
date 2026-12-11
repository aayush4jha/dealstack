import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import { contactReceived } from "@/lib/email/templates";
import { brand } from "@/lib/brand";

const schema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(5000),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const { name, email, subject, message } = parsed.data;

  try {
    const supabase = createServiceClient();
    const { error } = await supabase.from("support_tickets").insert({
      opened_by_email: email,
      subject: subject || `Contact from ${name}`,
      body: message,
      status: "open",
      priority: "normal",
    });
    if (error) throw error;
  } catch (err) {
    console.error("contact insert failed", err);
    return NextResponse.json({ error: "Could not save your message. Try again?" }, { status: 500 });
  }

  const ack = contactReceived({ name });
  const internalSubject = `Contact form: ${subject || name}`;
  const internalBody = `From: ${name} <${email}>\n\nSubject: ${subject ?? "(none)"}\n\n${message}`;
  await Promise.allSettled([
    sendEmail({ to: email, subject: ack.subject, html: ack.html }),
    sendEmail({
      to: brand.supportEmail,
      subject: internalSubject,
      html: `<pre style="font:14px/1.5 ui-monospace,monospace;white-space:pre-wrap;">${internalBody.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]!))}</pre>`,
      text: internalBody,
      replyTo: email,
    }),
  ]);

  return NextResponse.json({ ok: true });
}
