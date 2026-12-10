import { expect, test } from "@playwright/test";

// The opening counter stays out of the way of automated browsers, so these tests
// pretend to be an ordinary visitor.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
});

test("the opening counter counts up, moves away, and shows again on reload", async ({ page }) => {
  await page.goto("/");
  const intro = page.locator(".intro");
  await expect(intro).toBeVisible();
  await expect(intro.locator(".intro-count")).toHaveText(/^\d{1,3}$/);
  await expect(intro).toHaveCount(0, { timeout: 10_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();

  await page.reload();
  await expect(intro).toBeVisible();
  await expect(intro).toHaveCount(0, { timeout: 10_000 });
});

test("a click skips the opening counter", async ({ page }) => {
  await page.goto("/");
  const intro = page.locator(".intro");
  await expect(intro).toBeVisible();
  await intro.click();
  await expect(intro.locator(".intro-count")).toHaveText("100", { timeout: 1_000 });
  await expect(intro).toHaveCount(0, { timeout: 3_000 });
});

test("with reduced motion there is no opening counter", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".intro")).toHaveCount(0);
});
