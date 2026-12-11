-- ═══════════════════════════════════════════════════════════════
-- Rollback for 007_rls_swap.sql.
--
-- Rewrites every org-scoped policy back to the `organization_id =
-- get_my_org_id()` predicate it had before the swap. Depends on
-- get_my_org_id() still being defined (it is, by 001_core.sql which
-- defines current_org_id() but keeps get_my_org_id() for compat).
-- ═══════════════════════════════════════════════════════════════

-- Guard: define get_my_org_id() as an alias for current_org_id() if
-- the older helper was dropped during migrations.
create or replace function public.get_my_org_id()
returns uuid language sql stable security definer
set search_path = public as $$
  select public.current_org_id();
$$;

do $$
declare
  r record;
begin
  for r in
    select n.nspname as schema_name,
           c.relname as table_name,
           p.polname as policy_name,
           pg_get_expr(p.polqual, p.polrelid) as using_expr,
           p.polcmd as cmd
    from pg_policy p
    join pg_class c on c.oid = p.polrelid
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and pg_get_expr(p.polqual, p.polrelid) like '%current_org_id()%'
  loop
    execute format('drop policy if exists %I on %I.%I',
                   r.policy_name, r.schema_name, r.table_name);
    execute format(
      'create policy %I on %I.%I for %s using (%s)',
      r.policy_name, r.schema_name, r.table_name,
      cmdletter_to_word(r.cmd),
      replace(coalesce(r.using_expr, 'true'), 'public.current_org_id()', 'public.get_my_org_id()')
    );
  end loop;
end $$;
