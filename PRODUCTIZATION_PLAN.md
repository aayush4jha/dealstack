# Productization Plan

Written for: the founder/CTO of the new SaaS wrapped around the existing dealflow-app.

This plan converts the existing VC management product (at `~/Desktop/Dholakia/dealflow-app`) into a commercial, multi-tenant SaaS, without rewriting the core application.

---

## 0. Repository layout decision

- **`~/Desktop/Dholakia/dealflow-app`** — stays the source of truth for the core VC application. Branded "Dholakia Ventures" today, but internally already uses org-scoped data. Renamed metadata and a brand flip are low-cost; wholesale rewrites are not on the table.
- **`~/Desktop/SAAS`** — new repo for the commercial surface area (marketing site, pricing, demo booking, super-admin, billing, onboarding orchestration, docs/blog, platform settings).

Chosen architecture: **two deployments, one shared Supabase database**.

- Marketing + SaaS admin (SAAS repo) → deployed to `www.<brand>.com` on Vercel.
- Core app (dealflow-app) → deployed to `app.<brand>.com` on Vercel.
- Both talk to the same Supabase project. Supabase auth cookies set on the apex domain (`.<brand>.com`) so a signed-in user who finishes checkout on `www` lands signed-in on `app`.
- A monorepo was considered and rejected for now — the dealflow-app is a mature, actively used product on its own release cadence; coupling it into the SAAS build graph would slow both.

Everything the SAAS repo and the core app both need (plan/entitlement definitions, email templates, Supabase types) lives in the SAAS repo under `packages/shared` and is consumed by the core app via a thin copy script run at `dealflow-app` build time. No code duplication beyond that; the SaaS repo never re-implements a dealflow module.

---

## 1. Audit of the existing dealflow-app

### 1a. What is already functional and reusable as-is

| Area | Status | Where |
|---|---|---|
| Deal flow pipeline (stages, companies, filters, dedupe) | Production | `src/app/dealflow`, `src/lib/dealflow-filters.ts`, `src/lib/company-*.ts` |
| Portfolio management (investments, ownership, valuations, exits) | Production | `src/app/portfolio`, `src/lib/portfolio-utils.ts`, `src/lib/fund-portfolio.ts` |
| Fund + fund-house + fund ledger + debt schedules | Production | `src/app/fund*`, `src/lib/fund-*.ts`, `src/lib/debt-schedule.ts` |
| Legal workflow (SHA grid, legal tracker, legal import) | Production | `src/app/legal`, `src/lib/legal-*.ts`, `src/lib/sha-grid.ts` |
| Pitch form (public link, deck report, dedupe-on-submit) | Production | `src/app/pitch`, `src/lib/pitch-form.ts`, `src/lib/deck-report.ts` |
| AI chat (contextual Q&A over company data) | Production | `src/app/ai`, `src/components/chat`, `src/lib/chat-query.ts`, `src/lib/gemini.ts` |
| Analytics + pipeline analytics | Production | `src/app/analytics`, `src/app/pipeline-analytics` |
| Email integration (Gmail OAuth, triage, templates, signatures, draft) | Production | `src/app/api/gmail`, `src/lib/email-*.ts`, `src/lib/reply-*.ts`, `src/lib/signature.ts` |
| WhatsApp webhook | Production | `src/app/api/whatsapp`, `src/lib/whatsapp.ts` |
| Google OAuth sign-in | Production | `src/app/login`, `src/app/auth/callback`, `src/lib/supabase/*` |
| Permissions (page-based, decoupled from role) | Production | `src/lib/permissions.ts`, `src/lib/access.ts`, `src/lib/db-proxy-rules.ts`, `supabase/permissions-redesign.sql` |
| Row-Level Security + SECURITY DEFINER org helper | Production | `supabase/schema.sql`, `supabase/fix-rls-recursion.sql`, `supabase/security-lockdown.sql` |
| Version history + comments + audit logs | Production | `src/lib/version-history.ts`, `src/lib/comment-links.ts`, `supabase/audit-logs.sql` |
| Notifications | Production | `src/components/notifications`, `supabase/schema.sql` |
| Pending-invites allowlist (invite-driven signup) | Production | `supabase/pending-invites.sql`, `src/app/api/invite-user/route.ts` |
| Server-side verified API auth + token cache | Production | `src/lib/api-auth.ts` |
| Service-role DB proxy with field-level access rules | Production | `src/app/api/db`, `src/lib/db-proxy-rules.ts` |
| Test suite (30+ pinned pure-function test runners) | Production | `scripts/verify-*.mjs`, `package.json` scripts |

### 1b. What is already there but needs targeted changes

| Area | Why it needs work |
|---|---|
| **`invite-user` route hardcodes `ORGANIZATION_ID = '00000000-0000-0000-0000-000000000001'`** | Must read the acting admin's org from their profile, not a constant. One-line fix. |
| **Email `from` name is literally `"VC-SAAS"`** | Replace with env-driven brand name used by both repos. |
| **`<title>Dholakia Ventures — Deal Flow Management</title>`** in `app/layout.tsx` | Make title + sidebar branding per-org (org has `name`, `logo_url`; both already exist in schema). |
| **Supabase RLS helpers assume one user = one org** | Already true in schema (`profiles.organization_id`). Fine. But org-switching for people on multiple orgs needs a `memberships` table (see §2). |
| **`SUPER_ADMIN_EMAIL = 'aayush4jha@gmail.com'` is hardcoded** | Keep for bootstrap, but add a `platform_admins` table so the super-admin set is data, not code. |
| **Pitch form public link** uses `/pitch?org=<slug>` style already? Check | Must be deterministic per-org and work before the org has a custom domain. |
| **Dealflow homepage `/` is the app, not a marketing page** | On `app.<brand>.com` that is correct. The SAAS repo at `www.<brand>.com` will own `/`. |
| **Gmail OAuth redirect** pins one callback host | Needs allowlist of both `www` and `app` (or a dedicated `auth.<brand>.com`). |
| **`.env.local` in dealflow-app holds live Supabase keys** | Keep the dev file; production is set on Vercel. SAAS repo will reuse the same `NEXT_PUBLIC_SUPABASE_URL`/anon key and its own service-role key stored only in server env. |

### 1c. What is missing entirely (the SaaS gap)

Everything in the SAAS repo is missing. Listed here so §4 doesn't have to repeat it:

- Marketing site (home, product, features, solutions, pricing, demo, about, contact, blog, FAQ, privacy, terms).
- Demo booking: form, DB table, admin inbox, confirmation + internal notification emails, Calendly handoff.
- Pricing page + plan comparison + monthly/annual toggle.
- Signup flow (self-serve: Google → org create → plan select → Stripe/Razorpay checkout → provision org row + membership → redirect to `app.<brand>.com`).
- Multi-org memberships (one user → many orgs).
- Org-switcher in the core app header.
- Billing: Stripe (international) + Razorpay (India), webhook-driven subscription state in Supabase, entitlement enforcement in the core app's permission layer.
- Plan/entitlement model (seats, AI credits, storage, modules).
- Super-admin dashboard (orgs, users, subscriptions, revenue, demos, support, platform settings).
- Transactional email (Resend) with branded templates.
- Lead/CRM table for the super-admin.
- Support tickets (lightweight, table + inbox on super-admin side).
- Audit log viewer for the super-admin (feeds off existing `audit_logs`).
- Status page + uptime monitoring hooks.

---

## 2. Required database changes (minimal, additive, backward-compatible)

The core app already uses `profiles.organization_id` + `organizations(id, name, slug, logo_url)`. The changes below are additive. Dholakia Ventures's current data stays on `organization_id = '00000000-0000-0000-0000-000000000001'` and keeps working; it simply becomes **one tenant among many**.

New tables (all live in the SAAS repo under `packages/shared/sql/`; migrations applied to the shared Supabase project):

1. **`memberships`** — `(user_id, organization_id, role, permissions[], status, created_at)`. Replaces the single-org assumption in `profiles.organization_id` *for lookup*; `profiles.organization_id` becomes the user's **default** org. RLS: `exists (select 1 from memberships where user_id = auth.uid() and organization_id = <row>.organization_id and status = 'active')`.
2. **`plans`** — `(id, code, name, price_inr_month, price_inr_year, price_usd_month, price_usd_year, max_seats, max_storage_mb, ai_credits_month, modules jsonb, is_public)`.
3. **`subscriptions`** — `(id, organization_id, plan_id, status, provider, provider_subscription_id, current_period_start, current_period_end, cancel_at, trial_end, seat_count, currency)`.
4. **`invoices`** — `(id, organization_id, subscription_id, number, amount, currency, status, pdf_url, provider_invoice_id, issued_at)`.
5. **`entitlements`** — view or table that resolves the org's effective limits (plan defaults + overrides on `subscriptions`). The core app reads from this view; it never reads the plan directly.
6. **`demo_requests`** — `(id, name, work_email, phone, company, org_type, team_size, modules_of_interest[], current_software, additional_requirements, utm jsonb, status, assigned_to, created_at)`.
7. **`support_tickets`** — `(id, organization_id, opened_by, subject, status, priority, created_at)` + `support_ticket_messages`.
8. **`platform_admins`** — `(user_id, scope)`; bootstrap row inserted for `aayush4jha@gmail.com`.
9. **`platform_settings`** — single-row `(key, value jsonb)` keyed table for feature flags, hero CTA copy, maintenance flags, provider toggles.
10. **`audit_logs`** already exists; add an `organization_id` column where missing and extend RLS to be org-scoped.

RLS changes:

- Every org-scoped table's RLS currently checks `organization_id = public.get_my_org_id()`. Replace with `organization_id in (select organization_id from public.memberships where user_id = auth.uid() and status = 'active')`. Backward compatible because a Dholakia user with one membership gets the same set.
- `get_my_org_id()` becomes "default org"; add `set_current_org(uuid)` + `get_current_org()` that read a request-scoped setting the middleware sets from a cookie. This is how org-switching works without breaking existing policies.

Tenant-isolation test: a Playwright test in the SAAS repo seeds two orgs with distinct companies, logs in as user-of-org-A, and asserts that every `/api/*` endpoint returns zero rows from org-B — including the DB proxy, chat, notifications, and the pitch form. Required in CI before any production push.

---

## 3. Required authentication changes

- Keep Google OAuth as the single sign-in method for now. Supabase handles it.
- Add Supabase magic-link as a fallback (one line in the login page), because demo prospects without Google Workspace exist.
- OAuth redirect allowlist in Supabase: add `www.<brand>.com/auth/callback` and `app.<brand>.com/auth/callback`.
- Cookie domain: set Supabase auth cookies on `.<brand>.com` apex so a session on `www` is also valid on `app`.
- The current auth callback consults `pending_invites` to decide whether an unknown email may register. For the SaaS this gates **joining an existing org**; **creating a new org** is self-serve from the signup page and does not need an invite row. The callback needs two branches:
  - If there's a `pending_invites` row for the email → provision the membership from that invite (preserves today's behavior).
  - Else if the signup came from `/signup` on `www` → create a new org row + owner membership + default plan trial.
  - Else → reject (unauthorized), as today.

No change to the login UI in the core app; it will keep working.

---

## 4. Multi-tenancy changes in the core app (the minimum)

1. Replace the hardcoded `ORGANIZATION_ID` in `src/app/api/invite-user/route.ts` with `auth.actor.organizationId` (plumbed through `api-auth.ts`).
2. Change `get_my_org_id()` → `get_current_org()` across all RLS policies. One migration file; the function keeps the same signature so no application code changes.
3. Add an org-switcher to `src/components/layout/Sidebar.tsx`. Writes a `current_org` cookie read by the middleware, which calls `set_current_org(...)` on the Supabase client per request.
4. Replace the hardcoded `<title>` and sidebar brand with values from the current org's `name` / `logo_url` (both already in `organizations`).
5. Replace the hardcoded `SUPER_ADMIN_EMAIL` check with a `platform_admins` lookup. Keep the email constant as a bootstrap fallback.
6. Read entitlements on the server at the start of each request. Enforce in two layers:
   - Permission layer (`src/lib/permissions.ts`): if `ai` module isn't in the org's plan, the chat permission is implicitly off.
   - DB proxy (`src/lib/db-proxy-rules.ts`): if `max_seats` is at the cap, `profiles` insert is rejected with a clear 402.
7. Pitch-form public link: already works per-org via the `booking-tokens` + `pitch-form` tables; just make sure the token embeds `organization_id` (check `supabase/pitch-form.sql`).

Nothing else about the app changes. No new pages, no renamed modules, no reshuffled routes.

---

## 5. Integration architecture (the shape)

```
 ┌──────────────────────┐        ┌──────────────────────┐
 │  www.<brand>.com      │        │  app.<brand>.com      │
 │  (SAAS repo, Vercel)  │  →     │  (dealflow-app, Vercel)│
 │  marketing, pricing,  │  share │  the actual VC product │
 │  demo, signup,        │  auth  │  (deal flow, portfolio,│
 │  super-admin,         │  cookie│   fund, legal, AI, …) │
 │  billing checkout     │        │                       │
 └──────┬───────────────┘        └────────┬──────────────┘
        │                                 │
        └───────────┬─────────────────────┘
                    │
              ┌─────▼──────┐         ┌──────────────┐
              │  Supabase  │◀────────│   Stripe     │
              │ (Postgres, │         │   Razorpay   │
              │ Auth,      │         │   webhooks   │
              │ Storage,   │         └──────────────┘
              │ RLS)       │
              └─────┬──────┘         ┌──────────────┐
                    │                │   Resend     │
                    │                │ (transact.   │
                    │                │  email)      │
                    │                └──────────────┘
                    │
              ┌─────▼──────┐
              │  Gemini    │
              │  (existing │
              │   AI)      │
              └────────────┘
```

Shared code lives in the SAAS repo at `packages/shared` and is copied into the dealflow-app at its build time via a `prebuild` script (not symlinked, to keep Vercel builds isolated).

---

## 6. Implementation sequence (phases)

Phase numbering matches the original brief. After every phase I will stop, report what changed, list files, and name pending dependencies.

| Phase | What ships | Repo touched |
|---|---|---|
| 1 | Audit (this document). | SAAS |
| 2 | Productization plan (this document). | SAAS |
| 3 | SAAS repo skeleton: Next.js 16 app, design tokens, shared package, Supabase client wiring, apex-cookie auth, env matrix. | SAAS |
| 4 | Marketing site: home, product, features, solutions, pricing, about, contact, blog shell, FAQ, privacy, terms. Grounded only in capabilities already in dealflow-app. | SAAS |
| 5 | Demo booking end-to-end: form → `demo_requests` → Resend emails → super-admin inbox stub. | SAAS |
| 6 | Signup flow: Google auth → org create → trial sub → redirect to `app.<brand>.com`. Includes `memberships` + org-switcher in the core app. | SAAS + dealflow-app |
| 7 | Multi-tenancy hardening: targeted edits to dealflow-app from §4; cross-tenant isolation tests. | dealflow-app |
| 8 | Billing: Stripe + Razorpay checkouts, webhooks, `subscriptions`, `invoices`, entitlement view, enforcement in the core app's permission + DB-proxy layers. | SAAS + dealflow-app |
| 9 | Super-admin: orgs, users, subscriptions, revenue, demos, support, platform settings. Behind `platform_admins`. | SAAS |
| 10 | Transactional email set + brand swap in dealflow-app layout/sidebar. | both |
| 11 | End-to-end tests: signup → checkout → org isolation → core app → downgrade/cancel. Playwright, CI-gated. | SAAS |
| 12 | Deployment runbook, DNS, Supabase migration order, rollback plan, launch checklist. | SAAS |

---

## 7. Decisions I need from you before Phase 3

Three, and I'll stop for each:

1. **Brand name.** Memory note says firm names (Dholakia Ventures, XYZ Capital) are customers, not the product. The core app currently uses `"VC-SAAS"` as a placeholder in outgoing emails. I need a real product name + domain before I can wire the apex cookie, email `from`, and marketing copy. I'll ask next.
2. **Target geography for launch.** Changes which payment provider is primary (Razorpay vs Stripe), which currency is primary on the pricing page, and whether GST/VAT handling is phase-8 or phase-13+.
3. **Will Dholakia Ventures' live production DB be the same Supabase project the SaaS uses?** If yes, every migration in this plan is additive and must run against their live data with a rollback script. If no, we fork the schema into a new project and Dholakia stays untouched until cutover.

Everything after Phase 2 is blocked on (1) and (3). Phase 4 pricing copy is blocked on (2) but the rest of the marketing site is not.
