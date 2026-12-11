/**
 * Central brand config. Every user-visible string that mentions the product
 * reads from here, so renaming the SaaS later is one file-edit + env flip.
 *
 * Firm names (Dholakia Ventures, XYZ Capital, ...) are customers of this
 * platform, not the brand. Never render a customer's firm name as the
 * product name on the marketing site.
 */

export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME ?? "Dealstack",
  legalName: "Dealstack Technologies Pvt. Ltd.",
  tagline: "The whole deal stack, in one place.",
  valueProp:
    "One intelligent operating system to manage your entire investment lifecycle.",
  marketingUrl:
    process.env.NEXT_PUBLIC_MARKETING_URL ?? "https://dealstack.in",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "https://app.dealstack.in",
  authCookieDomain: process.env.AUTH_COOKIE_DOMAIN ?? ".dealstack.in",
  salesEmail: process.env.EMAIL_SALES_INBOX ?? "sales@dealstack.in",
  supportEmail: process.env.EMAIL_SUPPORT_INBOX ?? "support@dealstack.in",
  socials: {
    twitter: "https://twitter.com/dealstack",
    linkedin: "https://www.linkedin.com/company/dealstack",
  },
} as const;

export type Brand = typeof brand;
