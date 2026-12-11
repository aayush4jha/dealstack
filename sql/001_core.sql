-- ═══════════════════════════════════════════════════════════════
-- Dealstack — Core SaaS schema (fresh Supabase project)
--
-- This is migration 1 of N. Every migration file is self-contained
-- and runs in order (001, 002, ...). Apply with scripts/apply-
-- migrations.mjs or by pasting into the Supabase SQL editor.
--
-- The schema is designed so the existing dealflow-app can be
-- repointed at this project with no application changes beyond the
-- ones listed in PRODUCTIZATION_PLAN.md §4.
-- ═══════════════════════════════════════════════════════════════

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ─── Profiles (one row per auth.users) ─────────────────────
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    email text not null unique,
    name text not null default '',
    avatar_url text default '',
    -- Default org for the user. Multi-org users may belong to several;
    -- `memberships` is the source of truth for authorization.
    default_organization_id uuid,
    locale text default 'en-IN',
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);
alter table public.profiles enable row level security;

-- ─── Organizations (tenants) ───────────────────────────────
create table public.organizations (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    slug text unique not null,
    logo_url text default '',
    -- The organization type a customer declared at signup; used only
    -- to segment metrics in the super-admin.
    org_type text default 'vc_fund'
      check (org_type in ('vc_fund', 'family_office', 'angel_group',
                          'accelerator', 'corporate_vc', 'solo_gp',
                          'other')),
    -- Country for tax + currency defaults.
    country text default 'IN',
    -- GST number for Indian customers. NOT enforced here; captured
    -- on billing setup and validated at invoice time.
    gstin text,
    status text default 'active'
      check (status in ('active', 'suspended', 'cancelled', 'deleted')),
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);
alter table public.organizations enable row level security;

-- Backfill FK from profiles → organizations.
alter table public.profiles
    add constraint profiles_default_org_fk
    foreign key (default_organization_id)
    references public.organizations(id) on delete set null;

-- ─── Memberships (user ↔ org, many-to-many) ────────────────
-- Replaces the single-org assumption in the dealflow-app's original
-- schema. A user may own one org and be a member of another.
create table public.memberships (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references auth.users on delete cascade not null,
    organization_id uuid references public.organizations on delete cascade not null,
    -- The user's title inside this org — a label, not an authorization level.
    -- Authorization is in `permissions`, which is per-page.
    role text not null default 'member',
    permissions text[] not null default '{}',
    status text default 'active'
      check (status in ('active', 'invited', 'suspended', 'removed')),
    is_owner boolean default false,
    invited_by uuid references auth.users on delete set null,
    invited_at timestamptz,
    joined_at timestamptz default now(),
    created_at timestamptz default now(),
    updated_at timestamptz default now(),
    unique (user_id, organization_id)
);
alter table public.memberships enable row level security;

create index idx_memberships_user on public.memberships(user_id) where status = 'active';
create index idx_memberships_org on public.memberships(organization_id) where status = 'active';

-- ─── Platform admins (super-admin set — data, not code) ────
create table public.platform_admins (
    user_id uuid references auth.users on delete cascade primary key,
    email text not null,
    scope text not null default 'full'
      check (scope in ('full', 'support', 'finance', 'readonly')),
    added_by uuid references auth.users on delete set null,
    added_at timestamptz default now()
);
alter table public.platform_admins enable row level security;

-- ─── SECURITY DEFINER helpers ──────────────────────────────
-- These helpers bypass RLS to prevent infinite recursion in policies.

create or replace function public.is_platform_admin()
returns boolean language sql stable security definer
set search_path = public as $$
  select exists (
    select 1 from public.platform_admins where user_id = auth.uid()
  );
$$;

-- The org the user is currently "acting as". Stored in a request-scoped
-- GUC; set by the app's middleware from the `dealstack_current_org` cookie.
-- Falls back to the user's default org if nothing is set.
create or replace function public.current_org_id()
returns uuid language plpgsql stable security definer
set search_path = public as $$
declare
  claimed uuid;
  fallback uuid;
begin
  begin
    claimed := nullif(current_setting('request.jwt.claim.current_org', true), '')::uuid;
  exception when others then
    claimed := null;
  end;
  if claimed is not null then
    -- Only honour it if the user is actually a member.
    if exists (
      select 1 from public.memberships
      where user_id = auth.uid()
        and organization_id = claimed
        and status = 'active'
    ) then
      return claimed;
    end if;
  end if;
  select default_organization_id into fallback
  from public.profiles where id = auth.uid();
  return fallback;
end;
$$;

-- Does the current user belong to the given org (active membership)?
create or replace function public.is_org_member(org uuid)
returns boolean language sql stable security definer
set search_path = public as $$
  select exists (
    select 1 from public.memberships
    where user_id = auth.uid()
      and organization_id = org
      and status = 'active'
  );
$$;

-- Does the current user have `perm` for the given org?
create or replace function public.has_org_permission(org uuid, perm text)
returns boolean language sql stable security definer
set search_path = public as $$
  select exists (
    select 1 from public.memberships
    where user_id = auth.uid()
      and organization_id = org
      and status = 'active'
      and (perm = any(permissions) or 'admin' = any(permissions) or is_owner = true)
  );
$$;

-- ─── RLS: profiles ─────────────────────────────────────────
create policy "profiles_self_read" on public.profiles
    for select using (auth.uid() = id or public.is_platform_admin());
create policy "profiles_self_update" on public.profiles
    for update using (auth.uid() = id);
create policy "profiles_self_insert" on public.profiles
    for insert with check (auth.uid() = id);

-- Members of an org can read peer profiles via a view (added in a
-- later migration) — not by widening profiles RLS.

-- ─── RLS: organizations ────────────────────────────────────
create policy "orgs_members_read" on public.organizations
    for select using (public.is_org_member(id) or public.is_platform_admin());
create policy "orgs_owner_update" on public.organizations
    for update using (
      exists (
        select 1 from public.memberships
        where user_id = auth.uid()
          and organization_id = organizations.id
          and status = 'active'
          and is_owner = true
      )
      or public.is_platform_admin()
    );
create policy "orgs_platform_insert" on public.organizations
    for insert with check (public.is_platform_admin());
-- Self-serve signup creates orgs via the service role; no client insert.

-- ─── RLS: memberships ──────────────────────────────────────
create policy "memberships_self_or_coorg_read" on public.memberships
    for select using (
      user_id = auth.uid()
      or public.is_org_member(organization_id)
      or public.is_platform_admin()
    );
create policy "memberships_owner_write" on public.memberships
    for all using (
      exists (
        select 1 from public.memberships m2
        where m2.user_id = auth.uid()
          and m2.organization_id = memberships.organization_id
          and m2.status = 'active'
          and m2.is_owner = true
      )
      or public.is_platform_admin()
    );

-- ─── RLS: platform_admins ─────────────────────────────────
-- Only platform admins read; only service role writes.
create policy "platform_admins_read" on public.platform_admins
    for select using (public.is_platform_admin());

-- ─── updated_at triggers ──────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger organizations_touch before update on public.organizations
  for each row execute function public.touch_updated_at();
create trigger memberships_touch before update on public.memberships
  for each row execute function public.touch_updated_at();

-- ─── Auto-provision profile on signup ─────────────────────
-- The auth callback still gates WHO may sign up; this trigger just
-- fills the profile row once Supabase creates the auth.users row.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  insert into public.profiles (id, email, name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name',
             new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', '')
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
