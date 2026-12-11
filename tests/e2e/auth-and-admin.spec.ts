import { test, expect } from "@playwright/test";

test.describe("Access control", () => {
  test("/admin bounces signed-out users to login", async ({ page }) => {
    const res = await page.goto("/admin");
    expect(res?.status() ?? 200).toBeLessThan(400);
    await expect(page).toHaveURL(/\/login/);
  });

  test("/onboarding bounces signed-out users to signup", async ({ page }) => {
    await page.goto("/onboarding");
    await expect(page).toHaveURL(/\/signup/);
  });

  test("/settings/billing bounces signed-out users to login", async ({ page }) => {
    await page.goto("/settings/billing");
    await expect(page).toHaveURL(/\/login/);
  });

  test("/login renders google button", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("button", { name: /Continue with Google/i })).toBeVisible();
  });

  test("/signup renders plan context from query", async ({ page }) => {
    await page.goto("/signup?plan=professional");
    await expect(page.getByText(/Professional/)).toBeVisible();
  });
});
