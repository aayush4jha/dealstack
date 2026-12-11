import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import InviteTeamClient from "./InviteTeamClient";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Invite your team" };
export const dynamic = "force-dynamic";

export default async function PostSignup() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const service = createServiceClient();
  const { data: mem } = await service
    .from("memberships")
    .select("organization_id, organizations ( name, slug )")
    .eq("user_id", user.id)
    .eq("is_owner", true)
    .eq("status", "active")
    .limit(1)
    .single();

  if (!mem) redirect("/onboarding");

  const org = (mem as unknown as { organizations: { name: string; slug: string } | null }).organizations;

  return (
    <InviteTeamClient
      organizationId={mem.organization_id}
      orgName={org?.name ?? "Your workspace"}
      appUrl={brand.appUrl}
    />
  );
}
