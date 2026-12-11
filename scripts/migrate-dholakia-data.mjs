#!/usr/bin/env node
/**
 * Cutover migration: copy Dholakia's data from the old Supabase project
 * (OLD_*) into the Dealstack Supabase project (NEW_*), as tenant
 * organization_id = '00000000-0000-0000-0000-000000000001'.
 *
 * Non-destructive against OLD. Dry-run by default.
 *
 * Usage:
 *   OLD_DATABASE_URL=... NEW_DATABASE_URL=... node scripts/migrate-dholakia-data.mjs --dry
 *   OLD_DATABASE_URL=... NEW_DATABASE_URL=... node scripts/migrate-dholakia-data.mjs --apply
 *
 * Both URLs must be the *direct* Postgres URIs (not the pooler).
 *
 * The script does NOT touch auth.users on OLD; users keep their auth
 * identities. On NEW, profiles are inserted for every distinct email in
 * OLD.profiles. Memberships are created against the Dholakia org row.
 */

import pg from "pg";

const DRY = process.argv.includes("--dry") || !process.argv.includes("--apply");
const OLD = process.env.OLD_DATABASE_URL;
const NEW = process.env.NEW_DATABASE_URL;
if (!OLD || !NEW) {
  console.error("Set OLD_DATABASE_URL and NEW_DATABASE_URL.");
  process.exit(1);
}
const DHOLAKIA_ORG_ID = "00000000-0000-0000-0000-000000000001";

const oldDb = new pg.Client({ connectionString: OLD, ssl: { rejectUnauthorized: false } });
const newDb = new pg.Client({ connectionString: NEW, ssl: { rejectUnauthorized: false } });
await oldDb.connect();
await newDb.connect();

async function newHas(table) {
  const r = await newDb.query(`select to_regclass($1) as t`, [`public.${table}`]);
  return !!r.rows[0].t;
}

// Tables to copy, in FK order.
const TABLES = [
  "profiles", "companies", "pipeline_stages", "industries", "deal_source_names",
  "rejection_reason_categories", "rejection_sub_reasons", "rejection_records",
  "comments", "activity_logs", "notifications", "saved_views", "email_logs",
  "company_scores", "company_notes", "company_note_pages", "company_note_subpages",
  "note_comment_content", "company_documents", "company_feedback",
  "company_field_options", "company_board", "custom_statuses",
  "dealflow_hidden_lists", "debt_facilities", "founders", "fund_investments",
  "fund_portfolio", "pitch_deck_report", "sha_grids", "legal_fund_master",
  "pending_invites", "version_history", "audit_logs", "email_body",
  "email_ingestion", "editable", "booking_tokens", "mapping_rules",
  "shared_records", "stage_deadlines", "portfolio_health",
];

console.log(`${DRY ? "DRY RUN" : "APPLY"} — copying ${TABLES.length} tables into org ${DHOLAKIA_ORG_ID}`);

// Ensure the Dholakia org row exists on NEW.
if (!DRY) {
  await newDb.query(
    `insert into public.organizations (id, name, slug, status)
     values ($1, 'Dholakia Ventures', 'dholakia-ventures', 'active')
     on conflict (id) do nothing`,
    [DHOLAKIA_ORG_ID],
  );
}

for (const table of TABLES) {
  if (!(await newHas(table))) {
    console.log(`  ? ${table} — not on NEW, skipping`);
    continue;
  }
  const cols = (await newDb.query(
    `select column_name from information_schema.columns
      where table_schema='public' and table_name=$1
      order by ordinal_position`,
    [table],
  )).rows.map((r) => r.column_name);

  const hasOrg = cols.includes("organization_id");
  const colList = cols.map((c) => `"${c}"`).join(", ");

  const rows = (await oldDb.query(`select ${colList} from public.${table}`)).rows;
  console.log(`  ${rows.length.toString().padStart(6)}  ${table}${hasOrg ? "  (org-scoped)" : ""}`);
  if (DRY || rows.length === 0) continue;

  for (const row of rows) {
    if (hasOrg) row.organization_id = DHOLAKIA_ORG_ID;
    const vals = cols.map((_, i) => `$${i + 1}`).join(", ");
    try {
      await newDb.query(
        `insert into public.${table} (${colList}) values (${vals}) on conflict do nothing`,
        cols.map((c) => row[c]),
      );
    } catch (err) {
      console.error(`    ! ${table} insert failed:`, err.message);
    }
  }
}

// Create memberships for every profile.
if (!DRY) {
  await newDb.query(`
    insert into public.memberships (user_id, organization_id, role, permissions, is_owner, status, joined_at)
    select p.id, $1,
           coalesce(p.role, 'member'),
           coalesce(p.permissions, '{dashboard,dealflow,portfolio,contacts,emails,ai}'),
           (coalesce(p.role, '') = 'admin'),
           'active',
           now()
      from public.profiles p
     where p.id in (select id from public.profiles where id is not null)
     on conflict (user_id, organization_id) do nothing
  `, [DHOLAKIA_ORG_ID]);
}

await oldDb.end();
await newDb.end();
console.log(`${DRY ? "\nDry run complete. Re-run with --apply to write." : "\nDone."}`);
