# Dealstack

Commercial SaaS layer around the existing VC management product
(`~/Desktop/Dholakia/dealflow-app`). This repo owns:

- the marketing site at `www.dealstack.in`
- pricing and signup
- billing (Razorpay primary, Stripe secondary)
- super-admin
- transactional email templates
- Supabase migrations for the multi-tenant SaaS database
- shared types / plan definitions consumed by the core app

The core VC product (deal flow, portfolio, fund, legal, AI chat) lives
unchanged in the dealflow-app repo at `app.dealstack.in`.

## Stack

- Next.js 16 (App Router) + TypeScript + React 19
- Supabase (Postgres + Auth + Storage + RLS)
- Razorpay (India, primary) + Stripe (international, secondary)
- Resend (transactional email)

## Local development

```bash
cp .env.example .env.local      # fill in the Supabase / Razorpay / Stripe keys
npm install
npm run dev                     # http://localhost:3000
```

## Repo layout

```
src/
  app/
    (marketing)/   home, product, features, solutions, pricing, …
    (auth)/        login, signup, callback
    (checkout)/    razorpay + stripe flows
    admin/         super-admin (behind platform_admins)
    demo/          book a demo
    api/           server routes
  components/
    marketing/
    admin/
    ui/
  lib/
    brand.ts       product brand config (read-everywhere)
    plans.ts       plan + entitlement definitions
    supabase/      ssr client / server client / middleware
    email/         transactional email senders
    razorpay/      checkout + webhook verification
    stripe/        checkout + webhook verification
  middleware.ts    Supabase cookie refresh on apex domain
sql/               Supabase migrations, applied in order
```

## Related

- Core app: `~/Desktop/Dholakia/dealflow-app`
- Full plan: [PRODUCTIZATION_PLAN.md](./PRODUCTIZATION_PLAN.md)
