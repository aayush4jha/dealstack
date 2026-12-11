import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePlatformAdmin } from "@/lib/platform-admin";
import { createServiceClient } from "@/lib/supabase/server";

const schema = z.object({ value: z.unknown() });

export async function PUT(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const admin = await requirePlatformAdmin();
  if (admin.scope !== "full") return NextResponse.json({ error: "Full admins only" }, { status: 403 });
  const { key } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const service = createServiceClient();
  await service.from("platform_settings").upsert(
    { key, value: parsed.data.value as object, updated_by: admin.userId },
    { onConflict: "key" },
  );
  await service.from("platform_audit_log").insert({
    actor_user_id: admin.userId,
    actor_email: admin.email,
    action: "platform_settings.updated",
    entity_type: "platform_settings",
    entity_id: key,
    details: parsed.data.value as object,
  });
  return NextResponse.json({ ok: true });
}
