#!/usr/bin/env node
/**
 * Cross-tenant isolation smoke test.
 *
 * Creates two orgs (A and B), one user in each, and asserts that
 * every org-scoped table returns zero rows of org B's data when
 * queried under org A's user (with their current-org claim set
 * to A). Any leak fails the test.
 *
 * Usage:
 *   NEXT_PUBLIC_SUPABASE_URL=... \
 *   SUPABASE_SERVICE_ROLE_KEY=... \
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY=... \
 *   node scripts/tenant-isolation-test.mjs
 *
 * Exits 0 on success, non-zero on any leak.
 */

import { createClient } from "@supabase/supabase-js";

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON   = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SB_URL || !ANON || !SERVICE) {
  console.error("Missing Supabase env vars.");
  process.exit(2);
}

const admin = createClient(SB_URL, SERVICE, { auth: { persistSession: false } });

async function makeUserAndOrg(suffix) {
  const email = `isolation-test-${suffix}-${Date.now()}@dealstack.test`;
  const password = crypto.randomUUID();
  const { data: created, error: userErr } =
    await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (userErr) throw userErr;

  // Insert profile explicitly (trigger may not fire for admin.createUser).
  await admin.from("profiles").upsert({ id: created.user.id, email });

  const { data: org } = await admin.from("organizations").insert({
    name: `Isolation ${suffix}`,
    slug: `isolation-${suffix}-${Date.now()}`,
    status: "active",
  }).select("id").single();

  await admin.from("memberships").insert({
    user_id: created.user.id,
    organization_id: org.id,
    role: "owner",
    permissions: ["dashboard", "dealflow", "portfolio", "admin", "settings"],
    is_owner: true,
    status: "active",
  });
  await admin.from("profiles").update({ default_organization_id: org.id }).eq("id", created.user.id);

  // Seed a demo_request row per org so we have something to see/not-see.
  await admin.from("platform_audit_log").insert({
    actor_user_id: created.user.id,
    actor_email: email,
    organization_id: org.id,
    action: "isolation_test.seed",
    details: { marker: `org-${suffix}` },
  });

  return { user: created.user, email, password, orgId: org.id };
}

async function clientForUser({ email, password, orgId }) {
  const client = createClient(SB_URL, ANON, {
    auth: { persistSession: false },
    global: { headers: { "x-current-org": orgId } },
  });
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return client;
}

async function expectZero(client, table, columnValue, forOrg) {
  const { data, error } = await client
    .from(table)
    .select("*", { count: "exact" });
  if (error) {
    console.error(`  ✗ ${table}: ${error.message}`);
    return false;
  }
  const leaks = (data ?? []).filter((r) => r.organization_id === forOrg);
  if (leaks.length > 0) {
    console.error(`  ✗ ${table}: ${leaks.length} row(s) from org ${forOrg} visible`);
    return false;
  }
  console.log(`  ✓ ${table}: isolated`);
  return true;
}

async function cleanup({ user, orgId }) {
  await admin.from("memberships").delete().eq("user_id", user.id);
  await admin.from("organizations").delete().eq("id", orgId);
  await admin.from("platform_audit_log").delete().eq("organization_id", orgId);
  await admin.auth.admin.deleteUser(user.id);
}

const TABLES = ["organizations", "memberships", "subscriptions", "invoices",
                "demo_requests", "support_tickets", "platform_audit_log"];

(async () => {
  console.log("Creating org A …");
  const a = await makeUserAndOrg("a");
  console.log("Creating org B …");
  const b = await makeUserAndOrg("b");

  console.log(`\nUser A (org ${a.orgId}) querying every org-scoped table:`);
  const clientA = await clientForUser(a);
  let ok = true;
  for (const t of TABLES) ok = (await expectZero(clientA, t, "organization_id", b.orgId)) && ok;

  console.log(`\nUser B (org ${b.orgId}) querying every org-scoped table:`);
  const clientB = await clientForUser(b);
  for (const t of TABLES) ok = (await expectZero(clientB, t, "organization_id", a.orgId)) && ok;

  console.log("\nCleaning up …");
  await cleanup(a); await cleanup(b);

  if (!ok) {
    console.error("\nFAIL: cross-tenant leak detected.");
    process.exit(1);
  }
  console.log("\nPASS: no cross-tenant leaks.");
})().catch((e) => { console.error(e); process.exit(2); });
