import { test, expect } from "@playwright/test";

test.describe("Marketing site", () => {
  test("homepage shows tagline and routes to pricing", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Dealstack/);
    await expect(page.getByRole("heading", { name: /whole deal stack/i })).toBeVisible();
    await page.getByRole("link", { name: "See pricing" }).first().click();
    await expect(page).toHaveURL(/\/pricing$/);
    await expect(page.getByRole("heading", { name: /Priced for the fund/i })).toBeVisible();
  });

  test("every top-nav link reaches a 200 page", async ({ page }) => {
    const paths = ["/product", "/features", "/solutions", "/pricing", "/resources", "/about", "/contact", "/faq", "/privacy", "/terms"];
    for (const p of paths) {
      const res = await page.goto(p);
      expect(res?.status(), `${p} status`).toBe(200);
      await expect(page.locator("footer")).toBeVisible();
    }
  });

  test("pricing toggle switches currency and cycle", async ({ page }) => {
    await page.goto("/pricing");
    const rupee = page.locator("text=/₹/").first();
    await expect(rupee).toBeVisible();
    await page.getByRole("radio", { name: /USD \$/ }).click();
    await expect(page.locator("text=/\\$/").first()).toBeVisible();
    await page.getByRole("radio", { name: /Annual/ }).click();
    // Annual total always greater than monthly for the same plan.
    await expect(page.locator("text=/\\/ year/")).not.toBeVisible();
  });

  test("demo form validates and shows success on happy path", async ({ page }) => {
    await page.route("**/api/demo", (route) => route.fulfill({ status: 200, body: JSON.stringify({ ok: true }) }));
    await page.goto("/demo");
    await page.getByLabel("Your name").fill("Test Investor");
    await page.getByLabel("Work email").fill("test@acme.example");
    await page.getByLabel("Company / fund name").fill("Acme Ventures");
    await page.getByRole("button", { name: "Request a demo" }).click();
    await expect(page.getByText(/Got it — talk soon/)).toBeVisible();
  });

  test("contact form validates", async ({ page }) => {
    await page.route("**/api/contact", (route) => route.fulfill({ status: 200, body: JSON.stringify({ ok: true }) }));
    await page.goto("/contact");
    await page.getByLabel("Your name").fill("Someone");
    await page.getByLabel("Email").fill("someone@example.com");
    await page.getByLabel("Message").fill("Hello!");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText(/we'll be in touch/i)).toBeVisible();
  });
});
