import { existsSync } from "node:fs";

import { defineConfig, devices } from "@playwright/test";

import { TIME_ZONE_COOKIE } from "./src/shared/time-zone";
import { TEST_SUPPORT_EMAIL } from "./tests/support/support-email";
import { testDatabaseUrl } from "./tests/support/test-database";

if (existsSync(".env")) {
  process.loadEnvFile();
}

// Its own port, so the tests can run while `npm run dev` is using port 3000.
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

// Browsers use this machine's time zone. Each starts with the cookie that
// already names it, as for a returning user, so the first screen isn't
// rendered again (FR-38). "FR-38 the browser sends its time zone" starts
// without it, in another zone.
const timeZoneCookie = {
  name: TIME_ZONE_COOKIE,
  value: Intl.DateTimeFormat().resolvedOptions().timeZone,
  domain: "localhost",
  path: "/",
  expires: -1,
  httpOnly: false,
  secure: false,
  sameSite: "Lax" as const,
};

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    storageState: { cookies: [timeZoneCookie], origins: [] },
  },
  projects: [
    { name: "chromium", use: { ...devices["Pixel 7"] } },
    { name: "webkit", use: { ...devices["iPhone 15"] } },
  ],
  webServer: {
    command: `npm run db:migrate && npx tsx scripts/reset-test-database.ts && npm run build && npm run start -- --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 240_000,
    env: {
      APP_URL: baseURL,
      DATABASE_URL: testDatabaseUrl(process.env.DATABASE_URL),
      // Browser tests sign in through the development-only sign-in
      // (docs/07-SECURITY-AND-TESTING.md, section 2.4).
      DEV_SIGN_IN: "true",
      // CI has no .env; the browser tests sign sessions with a test-only value.
      BETTER_AUTH_SECRET:
        process.env.BETTER_AUTH_SECRET ??
        "browser-tests-only-secret-with-32-or-more-characters",
      // The legal pages publish this address (FR-40); the tests check it.
      SUPPORT_EMAIL: TEST_SUPPORT_EMAIL,
    },
  },
});
