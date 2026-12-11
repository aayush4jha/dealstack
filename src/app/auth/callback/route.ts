import { NextResponse, type NextRequest } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { brand } from "@/lib/brand";

/**
 * OAuth landing. Exchanges the Supabase code for a session cookie set
 * on the apex domain, then routes based on the `intent` param and on
 * whether the user has memberships yet.
 *
 * Three cases:
 *   1. `intent=signup` → onboarding (create org + trial sub).
 *   2. `intent=signin` and user has memberships → hand off to the core app.
 *   3. User has pending_memberships but no active ones → promote and hand off.
 *   4. User has nothing → send to /signup to pick a plan.
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const intent = url.searchParams.get("intent") ?? "signin";
  const plan = url.searchParams.get("plan");

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=missing_code", req.url));
  }

  const supabase = await createClient();
  const { data: { user }, error: exchErr } = await (async () => {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return { data: { user: null }, error };
    return await supabase.auth.getUser();
  })();

  if (exchErr || !user) {
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(exchErr?.message ?? "sign_in_failed")}`, req.url),
    );
  }

  const service = createServiceClient();
  // Promote any invite waiting on this email.
  if (user.email) {
    await service.rpc("promote_pending_memberships", {
      p_user_id: user.id,
      p_email: user.email.toLowerCase(),
    });
  }

  // Re-read memberships after the promotion.
  const { data: memberships } = await service
    .from("memberships")
    .select("organization_id, is_owner")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("joined_at", { ascending: true });

  if (intent === "signup") {
    // Signup intent: onboarding will create the org if the user has none.
    const to = new URL("/onboarding", req.url);
    if (plan) to.searchParams.set("plan", plan);
    return NextResponse.redirect(to);
  }

  if (!memberships || memberships.length === 0) {
    // No org yet — send through the paid-plan funnel to pick one.
    return NextResponse.redirect(new URL("/signup?reason=no_org", req.url));
  }

  // Set the current-org cookie if not already, then hand off to the app.
  const { data: profile } = await service
    .from("profiles")
    .select("default_organization_id")
    .eq("id", user.id)
    .single();
  const currentOrg = profile?.default_organization_id ?? memberships[0].organization_id;

  const res = NextResponse.redirect(brand.appUrl);
  res.cookies.set("dealstack_current_org", currentOrg, {
    domain: brand.authCookieDomain,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
