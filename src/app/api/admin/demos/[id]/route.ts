import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePlatformAdmin } from "@/lib/platform-admin";
import { createServiceClient } from "@/lib/supabase/server";

const STATUSES = ["new", "contacted", "qualified", "demo_scheduled", "demo_held", "won", "lost", "spam"] as const;
const schema = z.object({
  status: z.enum(STATUSES).optional(),
  notes: z.string().max(5000).optional(),
  assigned_to: z.string().uuid().nullable().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePlatformAdmin();
  if (admin.scope === "readonly") {
    return NextResponse.json({ error: "Read-only admin" }, { status: 403 });
  }
  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const service = createServiceClient();
  const { error } = await service.from("demo_requests").update(parsed.data).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await service.from("platform_audit_log").insert({
    actor_user_id: admin.userId,
    actor_email: admin.email,
    action: "demo_request.updated",
    entity_type: "demo_request",
    entity_id: id,
    details: parsed.data,
  });

  return NextResponse.json({ ok: true });
}
