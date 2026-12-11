-- ═══════════════════════════════════════════════════════════════
-- Bootstrap the platform owner. Run once after the owner has
-- signed in through Google at least one time, so that an
-- auth.users row exists for their email.
--
-- Idempotent.
-- ═══════════════════════════════════════════════════════════════

do $$
declare
  owner_email text := coalesce(
    current_setting('dealstack.bootstrap_email', true),
    'aayush4jha@gmail.com'
  );
  owner_user_id uuid;
begin
  select id into owner_user_id
  from auth.users
  where lower(email) = lower(owner_email)
  limit 1;

  if owner_user_id is null then
    raise notice 'Bootstrap skipped: no auth.users row for %. '
                 'Sign in once at the marketing site, then re-run this file.',
                 owner_email;
    return;
  end if;

  insert into public.platform_admins (user_id, email, scope, added_at)
  values (owner_user_id, owner_email, 'full', now())
  on conflict (user_id) do nothing;

  raise notice 'Bootstrap complete: % is a full platform admin.', owner_email;
end $$;
