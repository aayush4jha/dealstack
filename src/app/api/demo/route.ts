import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import { demoRequestCustomer, demoRequestInternal } from "@/lib/email/templates";
import { brand } from "@/lib/brand";

const schema = z.object({
  name: z.string().min(1).max(200),
  work_email: z.string().email(),
  phone: z.string().max(40).optional().nullable(),
  company: z.string().max(200).optional().nullable(),
  org_type: z.string().max(40).optional().nullable(),
  team_size: z.string().max(20).optional().nullable(),
  modules_of_interest: z.array(z.string().max(40)).max(20).optional().default([]),
  current_software: z.string().max(500).optional().nullable(),
  additional_requirements: z.string().max(4000).optional().nullable(),
  source: z.string().max(40).optional().default("website"),
  utm: z.record(z.string(), z.string()).optional().default({}),
});

// Trivial honeypot: anything in `website` field = bot.
export async function POST(req: NextRequest) {
  let body: unknown;
  try { body = await req.json(); } catch { body = {}; }
  if (body && typeof body === "object" && "website" in body && (body as Record<string, unknown>).website) {
    // Pretend success; let the bot move on.
    return NextResponse.json({ ok: true });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", details: parsed.error.flatten() }, { status: 400 });
  }
  const p = parsed.data;

  // Persist first; email second. If the DB fails, the form shows an error
  // so the visitor can retry — unlike email, which can fail silently.
  try {
    const supabase = createServiceClient();
    const { error } = await supabase.from("demo_requests").insert({
      name: p.name,
      work_email: p.work_email.toLowerCase(),
      phone: p.phone ?? null,
      company: p.company ?? null,
      org_type: p.org_type ?? null,
      team_size: p.team_size ?? null,
      modules_of_interest: p.modules_of_interest,
      current_software: p.current_software ?? null,
      additional_requirements: p.additional_requirements ?? null,
      source: p.source ?? "website",
      utm: p.utm ?? {},
    });
    if (error) throw error;
  } catch (err) {
    console.error("demo_requests insert failed", err);
    return NextResponse.json({ error: "Could not save your request. Try again?" }, { status: 500 });
  }

  // Fire-and-log the emails; a slow sender should not hold the response.
  const toSales = brand.salesEmail;
  const customer = demoRequestCustomer({ name: p.name });
  const internal = demoRequestInternal({
    name: p.name,
    work_email: p.work_email,
    phone: p.phone ?? undefined,
    company: p.company ?? undefined,
    org_type: p.org_type ?? undefined,
    team_size: p.team_size ?? undefined,
    modules_of_interest: p.modules_of_interest,
    current_software: p.current_software ?? undefined,
    additional_requirements: p.additional_requirements ?? undefined,
  });

  const [custRes, salesRes] = await Promise.allSettled([
    sendEmail({ to: p.work_email, subject: customer.subject, html: customer.html }),
    sendEmail({ to: toSales, subject: internal.subject, html: internal.html, replyTo: p.work_email }),
  ]);
  if (custRes.status === "rejected") console.error("demo email → customer failed", custRes.reason);
  if (salesRes.status === "rejected") console.error("demo email → sales failed", salesRes.reason);

  return NextResponse.json({ ok: true });
}
