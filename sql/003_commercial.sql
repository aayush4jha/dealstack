-- ═══════════════════════════════════════════════════════════════
-- Dealstack — Commercial layer: leads, support, platform settings
-- ═══════════════════════════════════════════════════════════════

-- ─── Demo requests / leads ────────────────────────────────
create table public.demo_requests (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    work_email text not null,
    phone text,
    company text,
    org_type text,
    team_size text,
    modules_of_interest text[] default '{}',
    current_software text,
    additional_requirements text,
    source text default 'website',
    utm jsonb default '{}',
    status text not null default 'new'
      check (status in ('new', 'contacted', 'qualified', 'demo_scheduled',
                        'demo_held', 'won', 'lost', 'spam')),
    assigned_to uuid references auth.users on delete set null,
    notes text,
    converted_to_org uuid references public.organizations on delete set null,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);
alter table public.demo_requests enable row level security;
create index idx_demo_status on public.demo_requests(status);
create index idx_demo_created on public.demo_requests(created_at desc);
-- No client policy: only the service role (website form) inserts; only
-- platform admins read via a super-admin API that itself uses the
-- service role after authorizing.
create policy "demo_requests_platform_read" on public.demo_requests
    for select using (public.is_platform_admin());

-- ─── Support tickets ──────────────────────────────────────
create table public.support_tickets (
    id uuid default uuid_generate_v4() primary key,
    organization_id uuid references public.organizations on delete set null,
    opened_by uuid references auth.users on delete set null,
    opened_by_email text not null,
    subject text not null,
    body text not null,
    status text not null default 'open'
      check (status in ('open', 'pending', 'resolved', 'closed')),
    priority text not null default 'normal'
      check (priority in ('low', 'normal', 'high', 'urgent')),
    assigned_to uuid references auth.users on delete set null,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);
alter table public.support_tickets enable row level security;
create policy "tickets_own_org_read" on public.support_tickets
    for select using (
      (organization_id is not null and public.is_org_member(organization_id))
      or opened_by = auth.uid()
      or public.is_platform_admin()
    );
create policy "tickets_open_insert" on public.support_tickets
    for insert with check (opened_by = auth.uid() or opened_by is null);

create table public.support_ticket_messages (
    id uuid default uuid_generate_v4() primary key,
    ticket_id uuid references public.support_tickets on delete cascade not null,
    author_user_id uuid references auth.users on delete set null,
    author_name text,
    author_type text not null default 'customer'
      check (author_type in ('customer', 'platform', 'system')),
    body text not null,
    is_internal boolean default false,
    created_at timestamptz default now()
);
alter table public.support_ticket_messages enable row level security;
create policy "ticket_msgs_scoped_read" on public.support_ticket_messages
    for select using (
      exists (
        select 1 from public.support_tickets t
        where t.id = ticket_id
          and (
            (t.organization_id is not null and public.is_org_member(t.organization_id))
            or t.opened_by = auth.uid()
            or public.is_platform_admin()
          )
      )
      and (is_internal = false or public.is_platform_admin())
    );

-- ─── Platform settings (key-value, admin-editable) ────────
create table public.platform_settings (
    key text primary key,
    value jsonb not null default '{}',
    updated_by uuid references auth.users on delete set null,
    updated_at timestamptz default now()
);
alter table public.platform_settings enable row level security;
create policy "platform_settings_admin_only" on public.platform_settings
    for all using (public.is_platform_admin());

-- ─── Audit log (platform-wide, feeds super-admin) ────────
create table public.platform_audit_log (
    id bigserial primary key,
    actor_user_id uuid references auth.users on delete set null,
    actor_email text,
    organization_id uuid references public.organizations on delete set null,
    action text not null,          -- e.g. 'subscription.upgraded', 'org.created'
    entity_type text,
    entity_id text,
    details jsonb default '{}',
    ip inet,
    user_agent text,
    created_at timestamptz default now()
);
alter table public.platform_audit_log enable row level security;
create index idx_audit_org on public.platform_audit_log(organization_id, created_at desc);
create index idx_audit_action on public.platform_audit_log(action, created_at desc);
create policy "audit_platform_read" on public.platform_audit_log
    for select using (public.is_platform_admin());
create policy "audit_org_own_read" on public.platform_audit_log
    for select using (
      organization_id is not null
      and public.has_org_permission(organization_id, 'audit_log')
    );

create trigger demo_requests_touch before update on public.demo_requests
  for each row execute function public.touch_updated_at();
create trigger tickets_touch before update on public.support_tickets
  for each row execute function public.touch_updated_at();
