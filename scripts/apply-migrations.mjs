#!/usr/bin/env node
/**
 * Apply the Supabase SQL migrations in sql/*.sql in filename order.
 *
 * Usage:
 *   DATABASE_URL=postgres://... node scripts/apply-migrations.mjs
 *
 * DATABASE_URL must be the *direct* Postgres connection string from
 * Supabase (Settings → Database → Connection string → URI), not the
 * pooler. The pooler rejects multi-statement execution.
 *
 * The script records applied filenames in `_dealstack_migrations` so
 * reruns only apply new files.
 */

import { readdir, readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "sql");
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_URL to the direct Postgres URI from Supabase.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();

await client.query(`
  create table if not exists public._dealstack_migrations (
    filename text primary key,
    applied_at timestamptz default now()
  );
`);

const files = (await readdir(DIR))
  .filter((f) => f.endsWith(".sql") && !f.startsWith("rollback_"))
  .sort();
const applied = new Set(
  (await client.query("select filename from public._dealstack_migrations")).rows.map((r) => r.filename),
);

let appliedThisRun = 0;
for (const f of files) {
  if (applied.has(f)) {
    console.log(`  skip ${f} (already applied)`);
    continue;
  }
  const sql = await readFile(join(DIR, f), "utf8");
  console.log(`  apply ${f}`);
  try {
    await client.query("begin");
    await client.query(sql);
    await client.query("insert into public._dealstack_migrations (filename) values ($1)", [f]);
    await client.query("commit");
    appliedThisRun += 1;
  } catch (err) {
    await client.query("rollback");
    console.error(`  failed ${f}:`, err.message);
    process.exit(1);
  }
}

await client.end();
console.log(`\nDone. ${appliedThisRun} migration(s) applied.`);
