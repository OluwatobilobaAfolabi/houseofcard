import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of ["/", "/stay/new-york", "/stay/nevada", "/house-rules", "/no-such-page"]) {
  test(`${path} has no accessibility problems`, async ({ page }) => {
    await page.goto(path);
    const found = async () => (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze())
      .violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
    expect(await found()).toEqual([]);
    const form = page.getByRole("form", { name: "Booking request" });
    if (await form.count()) {
      await form.getByRole("button", { name: "Book your stay" }).click();
      await expect(page.getByText("Enter your full name.")).toBeVisible();
      expect(await found()).toEqual([]);
    }
  });
}
