import { execSync } from "node:child_process";
import path from "node:path";
import { expect, type Page } from "@playwright/test";

// Shared by the e2e specs. They require the database (DATABASE_URL) with migrations applied
// and the school data seeded. Each run registers fresh users so tests can be repeated.

export const password = "dental2026";

// Sign-up and login hash passwords with bcrypt (deliberately slow, ~0.3 s each). With many
// tests registering in parallel the server queues that work, so allow extra time for the
// navigation that follows a submit.
export const afterSubmit = expect.configure({ timeout: 15_000 });

export function uniqueEmail(project: string) {
  return `e2e-${project}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}

export const passwordInput = (page: Page) =>
  page.getByLabel("Password", { exact: true });
export const confirmInput = (page: Page) =>
  page.getByLabel("Confirm password", { exact: true });

/** Signs up; `name` is split into first name (first word) and last name (the rest). */
export async function registerUser(page: Page, name: string, email: string) {
  const [firstName, ...rest] = name.split(" ");
  await page.goto("/register");
  await page.getByLabel("First name").fill(firstName);
  await page.getByLabel("Last name").fill(rest.join(" "));
  await page.getByLabel("Email").fill(email);
  await passwordInput(page).fill(password);
  await confirmInput(page).fill(password);
  await termsBox(page).check();
  await page.getByRole("button", { name: "Create account" }).click();
}

/** The sign-up consent box (Terms of Service and Privacy Policy). */
export const termsBox = (page: Page) =>
  page.getByRole("checkbox", { name: /I agree to the DentiVara Terms/ });

export async function logIn(page: Page, email: string, pass = password) {
  await page.getByLabel("Email").fill(email);
  await passwordInput(page).fill(pass);
  await page.getByRole("button", { name: "Log in" }).click();
}

/** Opens the profile menu in the header and logs out. */
export async function logOut(page: Page) {
  await page.getByRole("button", { name: /^Account menu for / }).click();
  await page.getByRole("menuitem", { name: "Log out" }).click();
}

/**
 * The signed-in navigation. On phones and tablets it sits behind the menu button, which is
 * opened first.
 */
export async function appNav(page: Page) {
  const nav = page.getByRole("navigation", { name: "App" });
  const menu = page.getByRole("button", { name: "Open menu" });
  if (await menu.isVisible()) {
    // A click before the page has hydrated does nothing, so retry until the menu opens.
    await expect(async () => {
      if (await menu.isVisible()) await menu.click();
      await expect(nav).toBeVisible({ timeout: 1_000 });
    }).toPass({ timeout: 15_000 });
  }
  return nav;
}

/**
 * Sets which terms version an account agreed to (null: none), straight in the test database,
 * as if they had agreed before the terms last changed. Uses the backend's Prisma CLI.
 */
export function setTermsVersion(email: string, version: string | null) {
  // Test values only (example.com addresses, fixed versions): quote them for SQL.
  const sql = (v: string | null) =>
    v === null ? "NULL" : `'${v.replaceAll("'", "''")}'`;
  execSync("npx prisma db execute --stdin", {
    cwd: path.join(__dirname, "../../../dentivara_backend"),
    env: { ...process.env, DATABASE_URL: process.env.E2E_TEST_DATABASE_URL },
    input: `UPDATE "User" SET "termsVersion" = ${sql(version)} WHERE email = ${sql(email.toLowerCase())};`,
    stdio: "pipe",
  });
}
