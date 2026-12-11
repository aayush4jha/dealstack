# Launch checklist

Written for: whoever is flipping the switch. One page, tick each box in
order. No box ticked speculatively.

## Infrastructure

- [ ] Vercel project `dealstack-marketing` is live on `www.dealstack.in` + `dealstack.in`.
- [ ] Vercel project `dealflow-app` is live on `app.dealstack.in`.
- [ ] Both Vercel projects have the full env matrix from `DEPLOYMENT.md` §5.
- [ ] Supabase `ap-south-1` project is created; direct Postgres URI saved.
- [ ] Supabase redirect URLs: `www`, `app`, `localhost:3000`.
- [ ] Google OAuth consent screen in **Production**, client id + secret in Supabase.
- [ ] `AUTH_COOKIE_DOMAIN=.dealstack.in` on both Vercel projects.

## Database

- [ ] `npm run db:migrate` applied; `_dealstack_migrations` shows 006 files.
- [ ] `plans` table has four rows (`starter`, `growth`, `professional`, `enterprise`).
- [ ] You, the owner, signed in once; `005_bootstrap_admin.sql` reran; your row is in `platform_admins`.
- [ ] `/admin` loads for you and 404s/redirects for a different Google account.

## Email

- [ ] Resend sending domain `dealstack.in` is verified.
- [ ] SPF, DKIM, DMARC records are live (dig against a fresh resolver).
- [ ] `sales@dealstack.in` and `support@dealstack.in` forward to real people.
- [ ] A test send from Resend arrives in Gmail and not in Promotions.

## Payments

### Razorpay (India, primary)
- [ ] Live keys in env (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, public key).
- [ ] Webhook at `/api/billing/webhook/razorpay` is registered.
- [ ] `RAZORPAY_WEBHOOK_SECRET` matches.
- [ ] Events selected: `subscription.*`, `payment.captured`, `payment.failed`, `invoice.paid`.
- [ ] A test subscription in test mode appeared in `/admin/subscriptions`.

### Stripe (international, secondary)
- [ ] Live keys in env.
- [ ] Webhook at `/api/billing/webhook/stripe` is registered.
- [ ] `STRIPE_WEBHOOK_SECRET` matches.
- [ ] Events: `checkout.session.completed`, `customer.subscription.*`, `invoice.paid`, `invoice.payment_failed`.

## Content

- [ ] `/privacy` and `/terms` reviewed by counsel (or at minimum, read front-to-back by you).
- [ ] `/about` says things that are true.
- [ ] No fabricated testimonials, no fabricated customer logos.
- [ ] `/resources` is clearly labeled "coming soon".
- [ ] FAQ dates are current.

## Security

- [ ] `SUPABASE_SERVICE_ROLE_KEY` is set **only** on server deployments, never exposed to the browser.
- [ ] `CRON_SECRET` is set and the cron hits `/api/cron/billing-emails` with it.
- [ ] `npm run test:isolation` exits 0.
- [ ] A smoke-test signup from a second Google account lands on its own org
      and cannot see the first org's members.

## Smoke tests (do in order)

- [ ] Open `dealstack.in` → redirects to `www.dealstack.in`.
- [ ] `/pricing` renders INR by default, switch to USD works.
- [ ] `/demo` → success screen → lead in `/admin/demos` → email in `sales@`.
- [ ] `/contact` → success screen → ticket in `/admin/support` → email in `support@`.
- [ ] `/signup` → Google → `/onboarding` → create org → `/post-signup` → `app.dealstack.in` logged in.
- [ ] From the app, sign out. Sign in on `www`. Lands back on the app.
- [ ] `/settings/billing` → Razorpay test subscription completes → `/admin/revenue` reflects it.
- [ ] `/admin` KPIs match your eyeball count.

## Go-live

- [ ] Change `robots.txt`-style flags (none in repo today) to allow indexing.
- [ ] Submit the sitemap to Google Search Console. (Create one if traffic matters.)
- [ ] Announce.

## Within 48h of launch

- [ ] First real signup walked through end-to-end.
- [ ] First real payment reconciled with the bank.
- [ ] A customer support reply has been sent from `/admin/support`.
- [ ] Vercel logs show zero 5xx on `/api/*` routes.
- [ ] One review of `/admin/audit` for anything unexpected.
