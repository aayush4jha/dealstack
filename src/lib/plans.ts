/**
 * Plan definitions — the source of truth for pricing page, checkout, and
 * entitlement enforcement. Prices here are the *initial positioning*; the
 * live values are kept in the `plans` table and overridable from the
 * super-admin so a price change does not require a redeploy.
 *
 * Everything the core dealflow-app needs to check (seat caps, module
 * access, AI credits) ships through `entitlements`, not plan codes.
 */

export type PlanCode = "starter" | "growth" | "professional" | "enterprise";

export type Module =
  | "dealflow"
  | "portfolio"
  | "fund"
  | "legal"
  | "analytics"
  | "ai"
  | "integrations"
  | "api"
  | "sso"
  | "audit_log"
  | "white_label";

export interface PlanDef {
  code: PlanCode;
  name: string;
  tagline: string;
  /** Monthly INR, GST exclusive. 0 for enterprise (quote). */
  priceInrMonth: number;
  /** Annual INR, billed once, GST exclusive. 0 for enterprise. */
  priceInrYear: number;
  /** Monthly USD for international checkout via Stripe. */
  priceUsdMonth: number;
  priceUsdYear: number;
  maxSeats: number;              // 0 = unlimited (enterprise only)
  maxStorageMb: number;          // 0 = unlimited
  aiCreditsPerMonth: number;     // 0 = unlimited
  modules: Module[];
  highlights: string[];
  public: boolean;               // is it listed on /pricing
  mostPopular?: boolean;
}

export const PLANS: PlanDef[] = [
  {
    code: "starter",
    name: "Starter",
    tagline: "For solo investors and nascent funds.",
    priceInrMonth: 4_999,
    priceInrYear: 49_990,          // ~2 months free
    priceUsdMonth: 69,
    priceUsdYear: 690,
    maxSeats: 3,
    maxStorageMb: 5_000,
    aiCreditsPerMonth: 500,
    modules: ["dealflow", "portfolio", "analytics"],
    highlights: [
      "Deal flow pipeline, custom stages",
      "Up to 3 team members",
      "Portfolio tracking (basic)",
      "Standard reports & CSV export",
      "Email support",
    ],
    public: true,
  },
  {
    code: "growth",
    name: "Growth",
    tagline: "For funds actively investing.",
    priceInrMonth: 14_999,
    priceInrYear: 149_990,
    priceUsdMonth: 199,
    priceUsdYear: 1_990,
    maxSeats: 10,
    maxStorageMb: 25_000,
    aiCreditsPerMonth: 3_000,
    modules: [
      "dealflow",
      "portfolio",
      "fund",
      "legal",
      "analytics",
      "ai",
    ],
    highlights: [
      "Everything in Starter, plus",
      "Legal & SHA workflows",
      "Fund ledger & debt schedules",
      "AI chat on company data",
      "Up to 10 team members",
      "Advanced reporting",
    ],
    public: true,
    mostPopular: true,
  },
  {
    code: "professional",
    name: "Professional",
    tagline: "For multi-fund managers and institutional funds.",
    priceInrMonth: 34_999,
    priceInrYear: 349_990,
    priceUsdMonth: 449,
    priceUsdYear: 4_490,
    maxSeats: 25,
    maxStorageMb: 100_000,
    aiCreditsPerMonth: 10_000,
    modules: [
      "dealflow",
      "portfolio",
      "fund",
      "legal",
      "analytics",
      "ai",
      "integrations",
      "api",
      "audit_log",
    ],
    highlights: [
      "Everything in Growth, plus",
      "Multi-fund support",
      "Advanced permissions & audit log",
      "Higher AI usage limits",
      "Integrations (Gmail, Calendar, WhatsApp)",
      "API access",
      "Priority support",
    ],
    public: true,
  },
  {
    code: "enterprise",
    name: "Enterprise",
    tagline: "For large funds and family offices.",
    priceInrMonth: 0,
    priceInrYear: 0,
    priceUsdMonth: 0,
    priceUsdYear: 0,
    maxSeats: 0,
    maxStorageMb: 0,
    aiCreditsPerMonth: 0,
    modules: [
      "dealflow",
      "portfolio",
      "fund",
      "legal",
      "analytics",
      "ai",
      "integrations",
      "api",
      "sso",
      "audit_log",
      "white_label",
    ],
    highlights: [
      "Everything in Professional, plus",
      "Unlimited seats & storage",
      "SSO (SAML / OIDC)",
      "White-label option",
      "Custom integrations",
      "Dedicated onboarding & CSM",
      "99.9% uptime SLA",
    ],
    public: true,
  },
];

export const TRIAL_DAYS = 14;
export const DEFAULT_TRIAL_PLAN: PlanCode = "growth";

export function getPlan(code: PlanCode): PlanDef {
  const p = PLANS.find((x) => x.code === code);
  if (!p) throw new Error(`Unknown plan: ${code}`);
  return p;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
