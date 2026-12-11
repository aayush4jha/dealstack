-- ═══════════════════════════════════════════════════════════════
-- Seed the four public plans. Idempotent — rerun safe.
-- Prices here mirror src/lib/plans.ts; keeping them in sync is a
-- release-checklist item (see PRODUCTIZATION_PLAN.md Phase 12).
-- ═══════════════════════════════════════════════════════════════

insert into public.plans
    (code, name, tagline,
     price_inr_month, price_inr_year, price_usd_month, price_usd_year,
     max_seats, max_storage_mb, ai_credits_month, modules, is_public, sort_order)
values
    ('starter', 'Starter', 'For solo investors and nascent funds.',
     4999, 49990, 69, 690,
     3, 5000, 500,
     '["dealflow","portfolio","analytics"]'::jsonb, true, 10),

    ('growth', 'Growth', 'For funds actively investing.',
     14999, 149990, 199, 1990,
     10, 25000, 3000,
     '["dealflow","portfolio","fund","legal","analytics","ai"]'::jsonb, true, 20),

    ('professional', 'Professional', 'For multi-fund managers and institutional funds.',
     34999, 349990, 449, 4490,
     25, 100000, 10000,
     '["dealflow","portfolio","fund","legal","analytics","ai","integrations","api","audit_log"]'::jsonb,
     true, 30),

    ('enterprise', 'Enterprise', 'For large funds and family offices.',
     0, 0, 0, 0,
     0, 0, 0,
     '["dealflow","portfolio","fund","legal","analytics","ai","integrations","api","sso","audit_log","white_label"]'::jsonb,
     true, 40)
on conflict (code) do update set
    name = excluded.name,
    tagline = excluded.tagline,
    price_inr_month = excluded.price_inr_month,
    price_inr_year = excluded.price_inr_year,
    price_usd_month = excluded.price_usd_month,
    price_usd_year = excluded.price_usd_year,
    max_seats = excluded.max_seats,
    max_storage_mb = excluded.max_storage_mb,
    ai_credits_month = excluded.ai_credits_month,
    modules = excluded.modules,
    sort_order = excluded.sort_order,
    updated_at = now();
