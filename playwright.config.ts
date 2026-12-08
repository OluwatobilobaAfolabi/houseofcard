import { defineConfig } from "@playwright/test";

const port = 3100;

// Uses the Google Chrome already on this computer. Bookings go to a test folder.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: `http://localhost:${port}`, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: "tablet", use: { viewport: { width: 820, height: 1180 } } },
    { name: "computer", use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `rm -rf .data/e2e && npm run build && npm run start -- -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      BOOKING_TEST_STORE: "1", BOOKING_TEST_DIR: ".data/e2e", SAMPLE_TOURS: process.env.SAMPLE_TOURS ?? "",
      DATABASE_URL: "", RESEND_API_KEY: "",
    },
  },
});
