import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePlatformAdmin } from "@/lib/platform-admin";
import { createServiceClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import { brand } from "@/lib/brand";

const schema = z.object({
  body: z.string().min(1).max(10000),
  status: z.enum(["open", "pending", "resolved", "closed"]).optional(),
  is_internal: z.boolean().default(false),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePlatformAdmin();
  if (admin.scope === "readonly") return NextResponse.json({ error: "Read-only" }, { status: 403 });
  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { body, status, is_internal } = parsed.data;

  const service = createServiceClient();
  const { data: ticket } = await service.from("support_tickets").select("opened_by_email, subject").eq("id", id).single();

  await service.from("support_ticket_messages").insert({
    ticket_id: id,
    author_user_id: admin.userId,
    author_name: admin.email,
    author_type: "platform",
    body,
    is_internal,
  });
  if (status) await service.from("support_tickets").update({ status }).eq("id", id);

  // Only send an email for non-internal replies.
  if (!is_internal && ticket?.opened_by_email) {
    await sendEmail({
      to: ticket.opened_by_email,
      subject: `Re: ${ticket.subject}`,
      html: `<pre style="font:14px/1.5 ui-monospace,monospace;white-space:pre-wrap;">${escape(body)}</pre>
             <p style="color:#8a8880;font-size:12px;">— The ${brand.name} team</p>`,
      text: body,
      replyTo: brand.supportEmail,
    });
  }

  return NextResponse.json({ ok: true });
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
