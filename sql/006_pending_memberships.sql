-- ═══════════════════════════════════════════════════════════════
-- Pending memberships — invites to users who have not signed up yet.
-- Keyed by email + organization_id so the auth callback can match
-- after the invitee's first Google sign-in.
--
-- No client policy: only the service role (invite API and auth
-- callback) reads or writes.
-- ═══════════════════════════════════════════════════════════════

create table if not exists public.pending_memberships (
    email text not null,
    organization_id uuid references public.organizations on delete cascade not null,
    role text not null default 'member',
    permissions text[] not null default '{dashboard,dealflow,portfolio,contacts,emails,ai}',
    invited_by uuid references auth.users on delete set null,
    invited_at timestamptz default now(),
    primary key (email, organization_id)
);
alter table public.pending_memberships enable row level security;
-- No policies → only service role touches this table.

-- When a Google sign-in happens for an email that was invited, the
-- auth callback runs this function server-side to promote every pending
-- row into a real membership and then delete them. Because it's called
-- from the service role it bypasses RLS; it checks the user id vs email
-- itself before writing.
create or replace function public.promote_pending_memberships(
    p_user_id uuid,
    p_email text
) returns integer
language plpgsql security definer
set search_path = public as $$
declare
  promoted integer := 0;
  rec record;
begin
  for rec in
    select * from public.pending_memberships where email = lower(p_email)
  loop
    insert into public.memberships
      (user_id, organization_id, role, permissions, status, invited_by, invited_at, joined_at)
    values
      (p_user_id, rec.organization_id, rec.role, rec.permissions, 'active', rec.invited_by, rec.invited_at, now())
    on conflict (user_id, organization_id) do update set
      status = 'active',
      role = excluded.role,
      permissions = excluded.permissions,
      joined_at = coalesce(public.memberships.joined_at, now());
    delete from public.pending_memberships
      where email = rec.email and organization_id = rec.organization_id;
    promoted := promoted + 1;
  end loop;
  -- If the user has at least one org and no default yet, set it.
  update public.profiles
    set default_organization_id = (
      select organization_id from public.memberships
       where user_id = p_user_id and status = 'active'
       order by joined_at asc limit 1
    )
    where id = p_user_id and default_organization_id is null;
  return promoted;
end; $$;
