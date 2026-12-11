import { NextResponse, type NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import { trialEndingSoon, trialExpired, subscriptionRenewing } from "@/lib/email/templates";

/**
 * Nightly cron. Call with:
 *   Authorization: Bearer <CRON_SECRET>
 * Scheduled on Vercel Cron (vercel.json) or any external scheduler.
 *
 * Sends:
 *   - trial-ending-soon on days (3, 1) before trial_end
 *   - trial-expired exactly on the day trial_end passed
 *   - renewal-reminder 3 days before current_period_end for active subs
 *
 * Idempotent via platform_audit_log: we don't re-send within 24h for
 * the same (sub, notice).
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization") ?? "";
    if (!auth.startsWith("Bearer ") || auth.slice(7) !== secret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const service = createServiceClient();
  const now = new Date();
  const dayMs = 86_400_000;

  // Pull trialing + active subs we care about. Enterprise can be excluded
  // by filtering on plan code, but trials of enterprise don't exist today.
  const { data: subs } = await service.from("subscriptions")
    .select("id, organization_id, status, trial_end, current_period_end, plans ( name ), organizations ( name )")
    .in("status", ["trialing", "active"]);

  let sent = 0;
  for (const sub of subs ?? []) {
    const orgName = (sub.organizations as unknown as { name?: string } | null)?.name ?? "your workspace";
    const planName = (sub.plans as unknown as { name?: string } | null)?.name ?? "Growth";

    // Resolve owner's email.
    const { data: owner } = await service.from("memberships")
      .select("profiles ( email, name )")
      .eq("organization_id", sub.organization_id).eq("is_owner", true).eq("status", "active")
      .limit(1).single();
    const ownerEmail = (owner?.profiles as unknown as { email?: string } | null)?.email;
    if (!ownerEmail) continue;

    // ── trial notices ──────────────────────────────
    if (sub.status === "trialing" && sub.trial_end) {
      const end = new Date(sub.trial_end);
      const daysLeft = Math.ceil((end.getTime() - now.getTime()) / dayMs);

      if ((daysLeft === 3 || daysLeft === 1) && daysLeft > 0) {
        if (await notAlreadySent(service, sub.id, `trial_ending_${daysLeft}d`)) {
          const t = trialEndingSoon({ orgName, daysLeft });
          await sendEmail({ to: ownerEmail, subject: t.subject, html: t.html, text: t.text });
          await recordSent(service, sub.id, `trial_ending_${daysLeft}d`);
          sent += 1;
        }
      }
      if (daysLeft <= 0 && daysLeft >= -1) {
        if (await notAlreadySent(service, sub.id, "trial_expired")) {
          const t = trialExpired({ orgName });
          await sendEmail({ to: ownerEmail, subject: t.subject, html: t.html, text: t.text });
          await recordSent(service, sub.id, "trial_expired");
          sent += 1;
        }
      }
    }

    // ── renewal reminder ──────────────────────────
    if (sub.status === "active" && sub.current_period_end) {
      const end = new Date(sub.current_period_end);
      const daysLeft = Math.ceil((end.getTime() - now.getTime()) / dayMs);
      if (daysLeft === 3) {
        if (await notAlreadySent(service, sub.id, "renewal_3d")) {
          // Look up latest paid invoice for amount & currency.
          const { data: inv } = await service.from("invoices")
            .select("amount, currency").eq("subscription_id", sub.id)
            .eq("status", "paid").order("paid_at", { ascending: false }).limit(1).single();
          const amount = (inv?.amount ?? 0) / 100;
          const currency = inv?.currency ?? "INR";
          const t = subscriptionRenewing({ orgName, renewDate: sub.current_period_end, amount, currency });
          await sendEmail({ to: ownerEmail, subject: t.subject, html: t.html, text: t.text });
          await recordSent(service, sub.id, "renewal_3d");
          sent += 1;
        }
      }
    }
  }

  return NextResponse.json({ ok: true, sent });
}

async function notAlreadySent(
  service: ReturnType<typeof createServiceClient>,
  subId: string,
  notice: string,
) {
  const since = new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString();
  const { data } = await service.from("platform_audit_log")
    .select("id")
    .eq("action", `email.${notice}`)
    .eq("entity_type", "subscription")
    .eq("entity_id", subId)
    .gte("created_at", since)
    .limit(1);
  return !data || data.length === 0;
}

async function recordSent(
  service: ReturnType<typeof createServiceClient>,
  subId: string,
  notice: string,
) {
  await service.from("platform_audit_log").insert({
    action: `email.${notice}`,
    entity_type: "subscription",
    entity_id: subId,
    details: { sent_at: new Date().toISOString() },
  });
}
