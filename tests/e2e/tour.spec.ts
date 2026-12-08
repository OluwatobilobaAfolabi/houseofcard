import { expect, test } from "@playwright/test";

// Run with: SAMPLE_TOURS=1 npm run test:e2e
test.beforeEach(() => test.skip(process.env.SAMPLE_TOURS !== "1", "needs the sample tour"));

test("the 360 viewer turns, zooms, switches rooms and reserves", async ({ page }, info) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Take a tour of Colorado" }).click();
  const viewer = page.getByRole("dialog");
  await expect(viewer.getByRole("heading", { name: "Colorado" })).toBeVisible();
  const frame = viewer.getByRole("application");
  await expect(frame).toBeFocused();
  await expect.poll(() => frame.locator("img").evaluateAll((all) => all.every((img) => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);

  const cube = frame.locator("> div");
  const look = () => cube.evaluate((el) => (el as HTMLElement).style.transform);

  await page.keyboard.press("ArrowRight");
  const first = await look();
  await page.keyboard.press("ArrowUp");
  const second = await look();
  expect(second).not.toBe(first);

  const box = (await frame.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  if (info.project.name === "phone") {
    const client = await page.context().newCDPSession(page);
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x - 80, y }] });
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 120, y, { steps: 4 });
    await page.mouse.up();
  }
  expect(await look()).not.toBe(second);

  const zoom = () => frame.evaluate((el) => (el as HTMLElement).style.perspective);
  const before = await zoom();
  await viewer.getByRole("button", { name: "Zoom in" }).click();
  expect(await zoom()).not.toBe(before);
  await viewer.getByRole("button", { name: "Reset view" }).click();
  expect(await zoom()).toBe(before);

  await viewer.getByRole("button", { name: "Window side" }).click();
  await expect(viewer.getByRole("button", { name: "Window side" })).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: `test-results/shots/tour-${info.project.name}.png` });
  await viewer.getByRole("button", { name: "Next room" }).click();
  await expect(viewer.getByRole("heading", { name: "Texas" })).toBeVisible();

  await viewer.getByRole("button", { name: "Reserve Texas" }).click();
  await expect(viewer).toBeHidden();
  await expect(page.getByLabel("Room", { exact: true })).toHaveValue("texas");
  await expect(page.locator("#reserve-title")).toBeInViewport();
});

test("Escape closes the viewer", async ({ page }) => {
  await page.goto("/stay/boston");
  await page.getByRole("button", { name: "Take a 3D tour" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});
