import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import { brand } from "@/lib/brand";

const schema = z.object({
  organization_id: z.string().uuid(),
  emails: z.array(z.string().email()).min(1).max(50),
  permissions: z.array(z.string()).optional(),
});

/**
 * Invites teammates to the organization. The inviter must be an active
 * member of the org (checked via a direct membership query under the
 * user's own auth, not the service role, so RLS stops cross-org abuse).
 *
 * Invitees are added to `pending_memberships` keyed by their email; the
 * next time they sign in through Google, the auth callback promotes the
 * row into a real membership. No URL-forgeable params.
 */
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { organization_id, emails } = parsed.data;

  // Authorize: the inviter must own this org (owners can invite anyone;
  // members with 'admin' can be allowed later).
  const { data: my, error: myErr } = await supabase
    .from("memberships")
    .select("is_owner, permissions")
    .eq("organization_id", organization_id)
    .eq("user_id", user.id)
    .eq("status", "active")
    .single();
  if (myErr || !my || !my.is_owner) {
    return NextResponse.json({ error: "Only workspace owners can invite" }, { status: 403 });
  }

  const service = createServiceClient();

  // We model invites as memberships in `invited` status. When the invitee
  // signs in, a trigger / the auth callback matches on email and promotes
  // the row. The core app's RLS sees `status = 'invited'` as nothing.

  // First, resolve any existing auth.users for these emails (they may
  // already have an account).
  const norm = emails.map((e) => e.toLowerCase().trim());
  const { data: existingProfiles } = await service
    .from("profiles")
    .select("id, email")
    .in("email", norm);
  const emailToUserId = new Map<string, string>();
  for (const p of existingProfiles ?? []) emailToUserId.set(p.email, p.id);

  const DEFAULT_PERMS = ["dashboard", "dealflow", "portfolio", "contacts", "emails", "ai"];
  const rows = norm.map((email) => ({
    user_id: emailToUserId.get(email) ?? null,
    organization_id,
    role: "member",
    permissions: DEFAULT_PERMS,
    status: emailToUserId.get(email) ? "active" : "invited",
    invited_by: user.id,
    invited_at: new Date().toISOString(),
  })).filter((r) => r.user_id !== null) as Array<{
    user_id: string; organization_id: string; role: string;
    permissions: string[]; status: string; invited_by: string; invited_at: string;
  }>;
  const pending = norm
    .filter((e) => !emailToUserId.has(e))
    .map((email) => ({ email, organization_id, invited_by: user.id }));

  if (rows.length) {
    await service.from("memberships").upsert(rows, { onConflict: "user_id,organization_id" });
  }
  // `pending_memberships` table is added in a tiny follow-up migration below.
  if (pending.length) {
    await service.from("pending_memberships").upsert(pending, { onConflict: "email,organization_id" });
  }

  // Fire invite emails.
  const { data: org } = await service.from("organizations").select("name").eq("id", organization_id).single();
  const inviterName = user.user_metadata?.full_name ?? user.email ?? "A teammate";
  await Promise.allSettled(norm.map((email) => sendEmail({
    to: email,
    subject: `${inviterName} invited you to ${org?.name ?? "their workspace"} on ${brand.name}`,
    html: inviteHtml({ inviter: inviterName, orgName: org?.name ?? "their workspace" }),
  })));

  await service.from("platform_audit_log").insert({
    actor_user_id: user.id,
    actor_email: user.email,
    organization_id,
    action: "members.invited",
    entity_type: "organization",
    entity_id: organization_id,
    details: { count: norm.length },
  });

  return NextResponse.json({ ok: true, invited: norm.length });
}

function inviteHtml({ inviter, orgName }: { inviter: string; orgName: string }) {
  const login = `${brand.marketingUrl}/login`;
  return `<!doctype html><html><body style="font-family:-apple-system,sans-serif;background:#fafaf7;padding:40px 20px;">
    <table width="560" cellpadding="0" cellspacing="0" style="margin:0 auto;background:#fff;border:1px solid #e7e5de;border-radius:12px;">
      <tr><td style="padding:32px;">
        <div style="font-family:Georgia,serif;font-size:22px;letter-spacing:-0.02em;">${brand.name}</div>
        <h2 style="margin-top:20px;">${escape(inviter)} invited you to ${escape(orgName)}</h2>
        <p style="color:#4a4a44;">Click below to accept the invite. Sign in with the Google account at this address and you'll land inside the workspace.</p>
        <p><a href="${login}" style="display:inline-block;background:#1a3f2e;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:500;">Accept invite</a></p>
      </td></tr>
    </table>
  </body></html>`;
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
