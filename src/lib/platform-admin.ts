import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";

/**
 * Server-side authorization for every /admin route and /api/admin endpoint.
 * The source of truth is the `platform_admins` table; the bootstrap env
 * var is a last-resort fallback when the DB can't be reached.
 *
 * Call at the top of every server component / route handler under /admin.
 */
export async function requirePlatformAdmin(): Promise<{
  userId: string;
  email: string;
  scope: "full" | "support" | "finance" | "readonly";
}> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");

  const service = createServiceClient();
  const { data: admin } = await service
    .from("platform_admins")
    .select("scope")
    .eq("user_id", user.id)
    .single();

  if (admin) {
    return { userId: user.id, email: user.email!, scope: admin.scope };
  }

  // Bootstrap fallback.
  const bootstrap = (process.env.PLATFORM_BOOTSTRAP_EMAIL ?? "").toLowerCase();
  if (bootstrap && user.email?.toLowerCase() === bootstrap) {
    return { userId: user.id, email: user.email, scope: "full" };
  }

  redirect("/");
}
