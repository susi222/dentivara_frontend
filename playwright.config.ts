import { readFileSync } from "node:fs";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import { parse } from "dotenv";

// Dedicated ports so the tests never talk to a dev server you have running.
const PORT = 3100;
const BACKEND_PORT = 4100;

/**
 * The tests use their own database, never the one you use: E2E_DATABASE_URL if set, otherwise
 * your DATABASE_URL (backend/.env.local) with "_test" added to the database name, e.g.
 * dentivara -> dentivara_test. It is emptied of accounts at the start of every run.
 */
function testDatabaseUrl(): string {
  if (process.env.E2E_DATABASE_URL) return process.env.E2E_DATABASE_URL;
  let main = process.env.DATABASE_URL;
  if (!main) {
    try {
      main = parse(
        readFileSync(path.join(__dirname, "../dentivara_backend/.env.local")),
      ).DATABASE_URL;
    } catch {
      // No .env.local: fall through to the error below.
    }
  }
  if (!main) {
    throw new Error(
      "Set DATABASE_URL (backend/.env.local) or E2E_DATABASE_URL for the tests.",
    );
  }
  const url = new URL(main);
  if (!url.pathname.endsWith("_test")) url.pathname += "_test";
  return url.toString();
}

const TEST_DATABASE_URL = testDatabaseUrl();
// Specs that need to set up data directly (e.g. the super admin in personas.spec.ts) read this.
process.env.E2E_TEST_DATABASE_URL = TEST_DATABASE_URL;
// Every verification code the test backend emails is this one (the tests can't read emails).
// The backend uses it only with NODE_ENV=test.
const TEST_EMAIL_CODE = "246810";
process.env.E2E_EMAIL_CODE = TEST_EMAIL_CODE;
// One id for the whole run, shared by the test workers (a worker restarts after a failure).
process.env.E2E_RUN_ID ??= String(Date.now());

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    {
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 360, height: 740 },
      },
    },
    {
      name: "tablet",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 768, height: 1024 },
      },
    },
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
  // Starts the backend API on the test database (prepared and emptied first) and a production
  // build of the frontend that forwards /api to it.
  webServer: [
    {
      command: "npm run db:test:prepare && npm run start",
      cwd: "../dentivara_backend",
      env: {
        PORT: String(BACKEND_PORT),
        DATABASE_URL: TEST_DATABASE_URL,
        NODE_ENV: "test",
        TEST_EMAIL_CODE,
        // Where Stripe sends the browser back after paying: this test site, not your own.
        APP_URL: `http://localhost:${PORT}`,
      },
      url: `http://localhost:${BACKEND_PORT}/api/health`,
      // Always a fresh backend, so it can't be one left running on the real database.
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `npm run build && npm run start -- -p ${PORT}`,
      env: { BACKEND_URL: `http://localhost:${BACKEND_PORT}` },
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
});
