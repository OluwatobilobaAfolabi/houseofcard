import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const samples = process.env.SAMPLE_TOURS === "1";
const slugs = ["new-york", "colorado", "texas", "washington", "montana", "georgia", "nevada", "boston", "arizona"];
const pages = ["/", ...slugs.map((slug) => `/stay/${slug}`), "/house-rules"];
const day = (ahead: number) => new Date(Date.now() + ahead * 86_400_000).toISOString().slice(0, 10);

test.beforeEach(() => test.skip(samples, "tour tests only"));

for (const path of pages) {
  test(`${path} is sound`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => { if (message.type() === "error") problems.push(message.text()); });
    page.on("pageerror", (error) => problems.push(error.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
    });
    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);

    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/\[TBC\]|\[MISSING|_Photo_|_360_|_Video_|undefined|null|NaN/);
    expect(text).not.toMatch(/360°|3D tour/i);

    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(await page.locator("h1").count()).toBe(1);
    expect(await page.locator("img:not([alt])").count()).toBe(0);
    const broken = await page.evaluate(() => [...document.images].filter((img) => img.complete && !img.naturalWidth).map((img) => img.src));
    expect(broken).toEqual([]);
    const ids = await page.evaluate(() => [...document.querySelectorAll("[id]")].map((el) => el.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
}

test("every inside link works", async ({ page, request }, info) => {
  test.skip(info.project.name !== "computer");
  const links = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    for (const href of await page.locator("a[href]").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href))) links.add(href);
  }
  for (const href of links) {
    if (!href.startsWith("http://localhost")) continue;
    const url = new URL(href);
    expect((await request.get(url.pathname)).status(), href).toBe(200);
    if (url.hash) {
      await page.goto(href);
      expect(await page.locator(url.hash).count(), href).toBe(1);
    }
  }
});

test("every page has a link preview picture that loads", async ({ page, request }, info) => {
  test.skip(info.project.name !== "computer");
  for (const path of pages) {
    await page.goto(path);
    const url = await page.locator('meta[property="og:image"]').first().getAttribute("content", { timeout: 2000 });
    expect((await request.get(new URL(url!).pathname)).status(), path).toBe(200);
  }
  expect((await request.get("/opengraph-image.jpg")).status()).toBe(200);
  expect((await request.get("/sitemap.xml")).status()).toBe(200);
});

test("clicking a small photo shows it in the large view", async ({ page }) => {
  await page.goto("/stay/new-york");
  const tiles = page.getByRole("list", { name: "Photos of New York" }).getByRole("button");
  expect(await tiles.count()).toBeGreaterThan(1);
  expect(await tiles.count()).toBeLessThanOrEqual(5);
  await expect(tiles.first()).toHaveAttribute("aria-pressed", "true");
  await tiles.nth(1).click();
  await expect(tiles.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(tiles.first()).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("img", { name: "New York: bedroom with a double bed, gold cushions, a wall-mounted TV and a mini fridge" })).toBeVisible();
  // Studios show their bedroom, kitchen and bathroom.
  await page.goto("/stay/nevada");
  const studioTiles = page.getByRole("list", { name: "Photos of Nevada" }).getByRole("button");
  await expect(studioTiles).toHaveCount(3);
  await studioTiles.nth(2).click();
  await expect(page.getByRole("img", { name: "Nevada: bathroom with a toilet, basin, lit mirror and water heater" })).toBeVisible();
});

test("every studio lists the same in-room amenities", async ({ page }) => {
  for (const slug of ["nevada", "boston", "arizona"]) {
    await page.goto(`/stay/${slug}`);
    const section = page.getByRole("region", { name: "In this studio" });
    await expect(section).toBeVisible();
    await expect(section.getByText("55-inch smart TV")).toBeVisible();
    await expect(section.getByText("Private balcony")).toHaveCount(0);
  }
});

test("all room cards are the same height", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(async () => new Set(await page.locator(".play-card").evaluateAll((cards) => cards.map((c) => (c as HTMLElement).offsetHeight))).size).toBe(1);
});

test("room cards are dealt as you scroll, and only as far as you scroll", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator(".play-card[data-deal]").count()).toBeGreaterThan(0);
  const first = page.locator(".play-card").first();
  const scrollCardTo = (share: number) => first.evaluate((card, share) => {
    scrollTo({ top: card.getBoundingClientRect().top + scrollY - innerHeight * share, behavior: "instant" });
  }, share);
  // Part way: the hand is holding the card and it is not laid yet. Stopping keeps it there.
  await scrollCardTo(0.8);
  await expect(page.locator(".deal-layer .deal-hand").first()).toBeVisible();
  await page.waitForTimeout(600);
  await expect(first).toHaveAttribute("data-deal", "waiting");
  // Further: it is laid and turned over, and stays that way when you scroll back up.
  await scrollCardTo(0.02);
  await expect(first).not.toHaveAttribute("data-deal");
  await expect(first).toHaveCSS("opacity", "1");
  await scrollCardTo(1.2);
  await expect(first).not.toHaveAttribute("data-deal");
  // Tabbing into a card that has not been dealt yet shows it at once.
  const last = page.locator(".play-card").last();
  await last.getByRole("link", { name: /^Reserve/ }).focus();
  await expect(last).not.toHaveAttribute("data-deal");
});

test("with reduced motion, room cards are simply there", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".play-card[data-deal]")).toHaveCount(0);
  await expect(page.locator(".deal-layer > *")).toHaveCount(0);
});

test("missing page shows the 404 page", async ({ page }) => {
  const response = await page.goto("/stay/florida");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("deck");
});

test("sample tour pictures stay hidden", async ({ request }) => {
  expect((await request.get("/api/sample-tour/front")).status()).toBe(404);
});

test("phone menu opens, closes and moves to a section", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Open menu" }).click();
  await menu.getByRole("link", { name: "Restaurant" }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator("#restaurant-title")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("");
});

async function fill(page: Page) {
  await page.getByLabel("Check-in", { exact: true }).fill(day(10));
  await page.getByLabel("Check-out", { exact: true }).fill(day(12));
  await page.getByLabel("Full name").fill("Ada Test");
  await page.getByLabel("Phone", { exact: true }).fill("0800 000 0000");
  await page.getByLabel("Email", { exact: true }).fill("ada@example.test");
  await page.waitForTimeout(2100);
}

test("reserving a studio picks it and limits guests to 2", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/^Guests/).selectOption("5");
  await page.getByRole("link", { name: "Reserve Arizona" }).click();
  await expect(page.getByLabel("Room", { exact: true })).toHaveValue("arizona");
  await expect(page.getByLabel(/^Guests/).locator("option")).toHaveCount(2);
  await expect(page.getByLabel(/^Guests/)).toHaveValue("2");
  await expect(page.locator("#reserve-title")).toBeInViewport();
});

test("mistakes are shown next to each box", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Check-in", { exact: true }).fill(day(10));
  await page.getByLabel("Check-out", { exact: true }).fill(day(9));
  await page.locator("#reserve").getByRole("button", { name: "Book your stay" }).click();
  await expect(page.getByText("Check-out must be after check-in.")).toBeVisible();
  await expect(page.getByText("Enter your full name.")).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveAttribute("aria-invalid", "true");
});

test("a booking is saved and both emails are written", async ({ page }, info) => {
  test.skip(info.project.name !== "computer", "visitors are limited to 5 an hour");
  await page.goto("/stay/nevada");
  await fill(page);
  await page.getByLabel(/pick-up/).check();
  await expect(page.getByText("₦150,000")).toBeVisible();
  await page.locator("#book").getByRole("button", { name: "Book your stay" }).click();
  await expect(page.getByText("Your request for Nevada has been received")).toBeVisible();
  const reference = (await page.getByText(/HC-[A-Z0-9]{6}/).first().innerText()).match(/HC-[A-Z0-9]{6}/)![0];
  const rows = JSON.parse(readFileSync(".data/e2e/bookings.json", "utf8")) as { reference: string; ownerEmail: string; estimate: number }[];
  expect(rows.find((row) => row.reference === reference)).toMatchObject({ ownerEmail: "sent", guestEmail: "sent", estimate: 150_000, room: "nevada" });
  const mails = JSON.parse(readFileSync(".data/e2e/outbox.json", "utf8")) as { subject: string }[];
  expect(mails.filter((mail) => mail.subject.includes(reference))).toHaveLength(2);
});

test("a lost connection never looks like success", async ({ page, context }) => {
  await page.goto("/stay/texas");
  await fill(page);
  await context.setOffline(true);
  await page.locator("#book").getByRole("button", { name: "Book your stay" }).click();
  await expect(page.getByText("did not go through")).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveValue("Ada Test");
});
