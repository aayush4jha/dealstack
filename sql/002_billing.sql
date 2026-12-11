-- ═══════════════════════════════════════════════════════════════
-- Dealstack — Plans, subscriptions, invoices, entitlements
-- ═══════════════════════════════════════════════════════════════

create table public.plans (
    id uuid default uuid_generate_v4() primary key,
    code text unique not null,
    name text not null,
    tagline text default '',
    price_inr_month integer not null default 0,
    price_inr_year integer not null default 0,
    price_usd_month integer not null default 0,
    price_usd_year integer not null default 0,
    max_seats integer not null default 0,        -- 0 = unlimited
    max_storage_mb integer not null default 0,   -- 0 = unlimited
    ai_credits_month integer not null default 0, -- 0 = unlimited
    modules jsonb not null default '[]',
    is_public boolean not null default true,
    sort_order integer not null default 0,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);
alter table public.plans enable row level security;
create policy "plans_public_read" on public.plans
    for select using (is_public = true or public.is_platform_admin());

create table public.subscriptions (
    id uuid default uuid_generate_v4() primary key,
    organization_id uuid references public.organizations on delete cascade not null,
    plan_id uuid references public.plans on delete restrict not null,
    status text not null default 'trialing'
      check (status in ('trialing', 'active', 'past_due', 'cancelled',
                        'incomplete', 'expired')),
    provider text not null default 'razorpay'
      check (provider in ('razorpay', 'stripe', 'manual')),
    provider_subscription_id text,
    provider_customer_id text,
    currency text not null default 'INR' check (currency in ('INR', 'USD')),
    billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'annual')),
    seat_count integer not null default 1,
    trial_end timestamptz,
    current_period_start timestamptz,
    current_period_end timestamptz,
    cancel_at timestamptz,
    cancelled_at timestamptz,
    cancel_reason text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);
alter table public.subscriptions enable row level security;
create index idx_subs_org on public.subscriptions(organization_id);
create index idx_subs_provider on public.subscriptions(provider, provider_subscription_id);
create policy "subs_org_read" on public.subscriptions
    for select using (public.is_org_member(organization_id) or public.is_platform_admin());

create table public.invoices (
    id uuid default uuid_generate_v4() primary key,
    organization_id uuid references public.organizations on delete cascade not null,
    subscription_id uuid references public.subscriptions on delete set null,
    number text,
    amount integer not null,            -- lowest denomination (paise / cents)
    tax_amount integer not null default 0,
    currency text not null default 'INR',
    status text not null default 'pending'
      check (status in ('pending', 'paid', 'failed', 'refunded', 'void')),
    provider text not null,
    provider_invoice_id text,
    pdf_url text,
    issued_at timestamptz default now(),
    paid_at timestamptz,
    created_at timestamptz default now()
);
alter table public.invoices enable row level security;
create index idx_invoices_org on public.invoices(organization_id);
create policy "invoices_org_read" on public.invoices
    for select using (public.is_org_member(organization_id) or public.is_platform_admin());

-- Per-org overrides (negotiated enterprise terms, promo credits). When
-- present, overrides the plan's defaults. Nulls mean "use plan value".
create table public.subscription_overrides (
    subscription_id uuid references public.subscriptions on delete cascade primary key,
    max_seats integer,
    max_storage_mb integer,
    ai_credits_month integer,
    extra_modules text[] default '{}',
    notes text
);
alter table public.subscription_overrides enable row level security;
create policy "sub_overrides_platform_only" on public.subscription_overrides
    for all using (public.is_platform_admin());

-- View the core app reads from: effective entitlement for the current org.
create or replace view public.entitlements as
select
    s.organization_id,
    s.id as subscription_id,
    s.status,
    s.currency,
    s.billing_cycle,
    s.trial_end,
    s.current_period_end,
    p.code as plan_code,
    p.name as plan_name,
    coalesce(o.max_seats, p.max_seats) as max_seats,
    coalesce(o.max_storage_mb, p.max_storage_mb) as max_storage_mb,
    coalesce(o.ai_credits_month, p.ai_credits_month) as ai_credits_month,
    (
      select array_agg(distinct m)
      from (
        select jsonb_array_elements_text(p.modules) as m
        union
        select unnest(coalesce(o.extra_modules, '{}'::text[]))
      ) mods
    ) as modules
from public.subscriptions s
join public.plans p on p.id = s.plan_id
left join public.subscription_overrides o on o.subscription_id = s.id
where s.status in ('trialing', 'active', 'past_due');

-- Convenience: entitlement for the current acting org.
create or replace function public.my_entitlement()
returns setof public.entitlements
language sql stable security definer
set search_path = public as $$
  select * from public.entitlements where organization_id = public.current_org_id();
$$;

create trigger plans_touch before update on public.plans
  for each row execute function public.touch_updated_at();
create trigger subs_touch before update on public.subscriptions
  for each row execute function public.touch_updated_at();
