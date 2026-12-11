import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { brand } from "@/lib/brand";

/**
 * OAuth landing. Exchanges the Supabase code for a session cookie set on the
 * apex domain, then routes based on the `intent` param:
 *
 *   intent=signin → marketing /dashboard-handoff (which bounces to app.*).
 *   intent=signup → /onboarding (Phase 6 creates the org + trial sub).
 *
 * This stub covers what Phase 3 needs. Phase 6 extends it with the org-
 * creation branch and the pending_invites / membership provisioning.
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
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(error.message)}`, req.url));
  }

  if (intent === "signup") {
    const to = new URL("/onboarding", req.url);
    if (plan) to.searchParams.set("plan", plan);
    return NextResponse.redirect(to);
  }

  // signin → hand off to the core app.
  return NextResponse.redirect(brand.appUrl);
}
