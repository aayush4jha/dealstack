# Dealstack deployment runbook

Written for: whoever is standing up Dealstack on real infrastructure, for
the first time or at cutover. Expect one working day of focused effort.

## 0. Prerequisites

- GitHub access to `aayush4jha/dealstack`.
- A Vercel team (free tier is fine to start).
- A domain you control. This runbook assumes `dealstack.in`.
- Supabase account.
- Razorpay merchant account (live keys) + Stripe account (live keys).
- Resend account with a verified sending domain.
- Google Cloud project with a configured OAuth consent screen (external, in production).

## 1. DNS

Point three subdomains on the same apex:

| Host             | Record      | Target                              |
|------------------|-------------|-------------------------------------|
| `dealstack.in`   | A / Alias   | Vercel (marketing + SaaS admin)     |
| `www.dealstack.in` | CNAME     | `cname.vercel-dns.com`              |
| `app.dealstack.in` | CNAME     | `cname.vercel-dns.com` (core app)   |

SPF/DKIM/DMARC are needed only after Resend is set up (§7).

## 2. Supabase project

1. Create a new project. Region: `ap-south-1` (Mumbai).
2. Save the Project URL, anon key, service-role key, and the direct
   Postgres URI (Settings → Database → Connection string → URI).
3. Set the site URL to `https://www.dealstack.in`.
4. Add redirect URLs: `https://www.dealstack.in/auth/callback`,
   `https://app.dealstack.in/auth/callback`, plus `http://localhost:3000/auth/callback`
   for local dev.
5. Enable Google OAuth under Authentication → Providers. Paste the
   Client ID / Client Secret from Google Cloud (next step).

## 3. Google OAuth

1. In Google Cloud Console → APIs & Services → Credentials, create an
   OAuth 2.0 Client ID (Web application).
2. Authorized JavaScript origins: `https://www.dealstack.in`,
   `https://app.dealstack.in`, `http://localhost:3000`.
3. Authorized redirect URIs: `https://<supabase-project>.supabase.co/auth/v1/callback`
   (Supabase will show you the exact URL).
4. Set OAuth consent screen to **Production**. Verification is needed
   only if you request restricted scopes; `openid email profile` does not.

## 4. Apply the migrations

```
export DATABASE_URL="postgres://postgres.<...>@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"
# Actually: use the direct URI, not the pooler.
npm run db:migrate
```

Order:

- `001_core.sql` — profiles, organizations, memberships, platform_admins, helpers, triggers.
- `002_billing.sql` — plans, subscriptions, invoices, entitlements view.
- `003_commercial.sql` — demo_requests, support_tickets, platform_audit_log, platform_settings.
- `004_seed_plans.sql` — upserts the four public plans.
- `005_bootstrap_admin.sql` — makes `PLATFORM_BOOTSTRAP_EMAIL` a platform admin (sign in once first).
- `006_pending_memberships.sql` — invites by email.
- `007_rls_swap.sql` — only runs when the dealflow-app schema is imported; otherwise a no-op.

Sign in at `https://www.dealstack.in/login` once with the bootstrap
email, then re-run migration 005 to grant admin.

## 5. Vercel: marketing deployment

1. Import the GitHub repo. Framework: Next.js. Root directory: `/`.
2. Add env vars (Settings → Environment Variables → Production):

| Key                                | Example                                    |
|------------------------------------|--------------------------------------------|
| `NEXT_PUBLIC_BRAND_NAME`           | `Dealstack`                                |
| `NEXT_PUBLIC_MARKETING_URL`        | `https://dealstack.in`                     |
| `NEXT_PUBLIC_APP_URL`              | `https://app.dealstack.in`                 |
| `AUTH_COOKIE_DOMAIN`               | `.dealstack.in`                            |
| `NEXT_PUBLIC_SUPABASE_URL`         | *(from Supabase)*                          |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`    | *(from Supabase)*                          |
| `SUPABASE_SERVICE_ROLE_KEY`        | *(from Supabase)*                          |
| `RESEND_API_KEY`                   | *(from Resend)*                            |
| `EMAIL_FROM`                       | `Dealstack <hello@dealstack.in>`           |
| `EMAIL_SALES_INBOX`                | `sales@dealstack.in`                       |
| `EMAIL_SUPPORT_INBOX`              | `support@dealstack.in`                     |
| `RAZORPAY_KEY_ID`                  | *(from Razorpay)*                          |
| `RAZORPAY_KEY_SECRET`              | *(from Razorpay)*                          |
| `RAZORPAY_WEBHOOK_SECRET`          | *(from Razorpay Webhooks page)*            |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID`      | same as `RAZORPAY_KEY_ID`                  |
| `STRIPE_SECRET_KEY`                | *(from Stripe)*                            |
| `STRIPE_WEBHOOK_SECRET`            | *(from Stripe)*                            |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`| *(from Stripe)*                           |
| `NEXT_PUBLIC_CALENDLY_URL`         | your Calendly scheduling link              |
| `PLATFORM_BOOTSTRAP_EMAIL`         | your Google email                          |
| `CRON_SECRET`                      | random 32-byte base64 string               |

3. Assign the domains `www.dealstack.in` and `dealstack.in` to this
   project. Set `dealstack.in` to redirect to `www.dealstack.in`.
4. Deploy.

Vercel Cron: `vercel.json` already declares the nightly billing-emails
cron at 07:00 UTC.

## 6. Vercel: dealflow-app (the core app)

Deploy `~/Desktop/Dholakia/dealflow-app` to a second Vercel project.
Point domain `app.dealstack.in` at it.

Reuse `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
from §5. Service role key is **only** needed on the SaaS deployment
for the write paths it owns (webhooks, super-admin); the dealflow-app
uses the anon client plus the user's session.

Set `AUTH_COOKIE_DOMAIN=.dealstack.in` here too so cookies read on the
right scope.

## 7. Resend sending domain

1. Add `dealstack.in` as a sending domain. Resend emits DKIM records; add
   them to DNS.
2. Add SPF `v=spf1 include:_spf.resend.com ~all`.
3. Add DMARC `v=DMARC1; p=quarantine; rua=mailto:dmarc@dealstack.in; adkim=s; aspf=s`.
4. Wait for Resend to show "Verified" (≤ 30 min).
5. Send a test from the Resend dashboard to confirm.

## 8. Razorpay webhooks

1. Razorpay Dashboard → Settings → Webhooks → Create.
2. URL: `https://www.dealstack.in/api/billing/webhook/razorpay`.
3. Alert email: `sales@dealstack.in`.
4. Secret: copy into `RAZORPAY_WEBHOOK_SECRET` (§5), redeploy.
5. Events: `subscription.*`, `payment.captured`, `payment.failed`,
   `invoice.paid`.

Sanity check:
- Trigger a test event from the dashboard. It should appear in
  `/admin/audit` with action starting `razorpay.`.

## 9. Stripe webhooks

1. Stripe Dashboard → Developers → Webhooks → Add endpoint.
2. URL: `https://www.dealstack.in/api/billing/webhook/stripe`.
3. Events: `checkout.session.completed`, `customer.subscription.*`,
   `invoice.paid`, `invoice.payment_failed`.
4. Copy the signing secret into `STRIPE_WEBHOOK_SECRET`, redeploy.

## 10. Smoke test the production deployment

In order:

1. Visit `https://dealstack.in` — redirects to `https://www.dealstack.in`.
2. Open `/pricing`, toggle currency + cycle, sanity-check prices.
3. Fill the `/demo` form. Expect: entry in `/admin/demos`, email in your
   own inbox (customer confirmation), email in `sales@dealstack.in`.
4. Click `Start free trial` → Google OAuth → `/onboarding` → create an
   org called "Smoke Test Fund" → `/post-signup` → `Open workspace`
   → lands on `app.dealstack.in` with the session recognised.
5. From `app.dealstack.in`, sign out. From `www.dealstack.in` sign back
   in. Verify you still land on the core app.
6. Back on `www.dealstack.in/settings/billing`, pick Growth monthly and
   start the Razorpay flow. Use a test UPI id. Expect a `/admin/revenue`
   bump and an "Subscription active" email to the owner.
7. Open `/admin` — KPIs should show 1 active, 0 trialing (because you
   upgraded), 1 demo lead, 0 open tickets, MRR ≥ ₹14,999.

## 11. Pre-cutover isolation test

Required before pointing Dholakia's production at this Supabase project.

```
npm run test:isolation
```

Must exit 0 with "PASS: no cross-tenant leaks."

If it fails, do not cut over. Investigate the leaking table — most
likely cause: an org-scoped table whose RLS was not swapped to the
membership predicate by `007_rls_swap.sql` (the swap only touches
policies that still reference `get_my_org_id()`).

## 12. Cutting over the Dholakia production

When ready (weekend or late evening):

1. Email Dholakia: 30-minute read-only window starting now.
2. On their existing Supabase, run a full export via `pg_dump`.
3. On the new Dealstack Supabase, apply the dealflow-app's own schema
   (its `supabase/*.sql` files) — this creates `companies`, `deals`, etc.
4. Run `scripts/migrate-dholakia-data.mjs --dry` to see row counts.
5. Run with `--apply` to copy.
6. Run `sql/007_rls_swap.sql` — it will now find the imported tables
   and swap every `get_my_org_id()` policy to `is_org_member()`.
7. Apply the patches in `dealflow-app-patch/` to the dealflow-app repo:

   ```
   cd ~/Desktop/Dholakia/dealflow-app
   for p in ~/Desktop/SAAS/dealflow-app-patch/*.patch; do
     git apply --check "$p" && git apply "$p" || { echo "patch failed: $p"; break; }
   done
   ```

8. Point dealflow-app's Vercel env at the Dealstack Supabase project.
9. Redeploy dealflow-app to `app.dealstack.in`.
10. Lift the read-only banner and email Dholakia.
11. Run `npm run test:isolation` one more time against the now-live
    shared project. Must be green.

## 13. Day-one checks

- Every signup is landing in `/admin/organizations` with a trial sub.
- Payment events show in `/admin/audit` with `razorpay.*` / `stripe.*`.
- Resend dashboard shows outgoing mail with 100% delivery.
- No 5xx in Vercel logs for `/api/*` routes over 24h.
- A test demo request from an incognito browser arrives in both
  `/admin/demos` and the sales inbox within 60 seconds.

## 14. If things break

- **Signup lands on /login with ?error=unauthorized**: `pending_invites`
  (legacy, Dholakia-only) is being consulted. Confirm `auth/callback`
  took the "new org" branch (intent=signup).
- **"Not an active organization"** on `/settings/billing`: the user's
  `memberships` row exists but the `dealstack_current_org` cookie points
  at a different id. Delete the cookie or let them pick a workspace
  from `/post-signup`.
- **Razorpay webhook always rejects as invalid signature**: the webhook
  body was parsed before verification. Make sure the handler uses
  `req.text()` first. The included handler already does.
- **Cross-tenant leak in `/admin/support`**: the ticket RLS lets the
  opened_by read their own ticket. If the opened_by is a platform admin
  of another org, they can see tickets from that org. That's working
  as designed; verify the leaker is not actually a platform admin.

## 15. Rolling back

- **Rolling back the SaaS code**: `git revert` on the SAAS repo and
  redeploy. The marketing site and super-admin go back; the dealflow-app
  is independent.
- **Rolling back the RLS swap**: run `sql/rollback_007.sql`. It
  reinstates `get_my_org_id()` and rewrites the policies back.
- **Rolling back the Dholakia cutover**: point the dealflow-app's env
  back at the old Supabase project. The old project was never deleted.
