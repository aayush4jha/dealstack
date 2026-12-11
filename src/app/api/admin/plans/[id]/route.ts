import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requirePlatformAdmin } from "@/lib/platform-admin";
import { createServiceClient } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().min(1).max(120).optional(),
  tagline: z.string().max(200).nullable().optional(),
  price_inr_month: z.number().int().min(0).optional(),
  price_inr_year: z.number().int().min(0).optional(),
  price_usd_month: z.number().int().min(0).optional(),
  price_usd_year: z.number().int().min(0).optional(),
  max_seats: z.number().int().min(0).optional(),
  max_storage_mb: z.number().int().min(0).optional(),
  ai_credits_month: z.number().int().min(0).optional(),
  is_public: z.boolean().optional(),
  sort_order: z.number().int().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePlatformAdmin();
  if (admin.scope !== "full" && admin.scope !== "finance") {
    return NextResponse.json({ error: "Not permitted" }, { status: 403 });
  }
  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const service = createServiceClient();
  const { error } = await service.from("plans").update(parsed.data).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await service.from("platform_audit_log").insert({
    actor_user_id: admin.userId,
    actor_email: admin.email,
    action: "plan.updated",
    entity_type: "plan",
    entity_id: id,
    details: parsed.data,
  });

  return NextResponse.json({ ok: true });
}
