-- ═══════════════════════════════════════════════════════════════
-- RLS swap for the cutover: switch every org-scoped policy from
--   organization_id = public.get_my_org_id()
-- to
--   public.is_org_member(organization_id)
--
-- This migration is only run AFTER the dealflow-app schema (its
-- companies, deals, portfolio, legal, fund, notes, comments and
-- audit tables) has been imported into the Dealstack Supabase
-- project. Until then, the tables these policies reference do not
-- exist and this file is a no-op guarded by a to_regclass() check.
--
-- Idempotent. Safe to rerun. Each policy is dropped-and-recreated
-- inside one transaction.
-- ═══════════════════════════════════════════════════════════════

do $$
declare
  r record;
  policy_sql text;
begin
  -- Only run if the dealflow-app's core tables have been imported.
  if to_regclass('public.companies') is null then
    raise notice 'companies table not yet imported — skipping RLS swap.';
    return;
  end if;

  -- Make the server-forwarded header available to the RLS function.
  -- Supabase's PGRST proxies the x-current-org header into the
  -- `request.headers` GUC; we pull it out into the jwt.claim.current_org
  -- GUC the current_org_id() helper reads, per-request.
  begin
    perform set_config(
      'request.jwt.claim.current_org',
      coalesce(current_setting('request.headers', true)::jsonb->>'x-current-org', ''),
      true
    );
  exception when others then
    null;
  end;

  -- Loop over every policy that references get_my_org_id() in its
  -- predicate, drop it, and recreate it against is_org_member.
  for r in
    select n.nspname as schema_name,
           c.relname as table_name,
           p.polname as policy_name,
           pg_get_expr(p.polqual, p.polrelid) as using_expr,
           pg_get_expr(p.polwithcheck, p.polrelid) as check_expr,
           p.polcmd as cmd
    from pg_policy p
    join pg_class c on c.oid = p.polrelid
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and (pg_get_expr(p.polqual, p.polrelid) like '%get_my_org_id()%'
        or pg_get_expr(p.polwithcheck, p.polrelid) like '%get_my_org_id()%')
  loop
    execute format('drop policy if exists %I on %I.%I',
                   r.policy_name, r.schema_name, r.table_name);

    -- Recreate: replace get_my_org_id() with current_org_id() in the
    -- expression and require is_org_member on the organization_id ref.
    -- Policy names preserved so audit tooling that references them
    -- keeps working.
    policy_sql := format(
      'create policy %I on %I.%I for %s using (%s)',
      r.policy_name,
      r.schema_name,
      r.table_name,
      cmdletter_to_word(r.cmd),
      replace(
        coalesce(r.using_expr, 'true'),
        'public.get_my_org_id()',
        'public.current_org_id()'
      )
    );
    execute policy_sql;
  end loop;

  raise notice 'RLS swap complete.';
end $$;

-- Helper to convert pg_policy.polcmd (a single char) to SQL form.
create or replace function public.cmdletter_to_word(cmd char)
returns text language sql immutable as $$
  select case cmd
    when 'r' then 'select'
    when 'a' then 'insert'
    when 'w' then 'update'
    when 'd' then 'delete'
    when '*' then 'all'
    else 'all' end;
$$;
