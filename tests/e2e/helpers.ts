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

/** The code the test backend puts in every verification email (see playwright.config.ts). */
export const emailCode = () => process.env.E2E_EMAIL_CODE ?? "246810";

let phones = 0;
/** A mobile number no other test account uses: an India one, "+91 98xxx xxxxx". */
export function uniquePhone() {
  const time = `${Date.now() % 1e6}`.padStart(6, "0");
  phones = (phones + 1) % 10;
  const digits = `98${phones}${process.pid % 10}${time}`;
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

/**
 * Fills the sign-up's phone box with an international number ("+91 98765 43210"): typed with
 * its + code, the number picks its country by itself, as when someone pastes it.
 */
export async function fillPhone(page: Page, phone: string) {
  await page.getByLabel("Phone number").fill(phone);
}

/**
 * Signs up; `name` is split into first name (first word) and last name (the rest). Then, as a
 * new applicant must, enters the code emailed to them, which opens the dashboard.
 * `confirm: false` stops after pressing "Create account" (e.g. to check an error).
 */
export async function registerUser(
  page: Page,
  name: string,
  email: string,
  {
    phone = uniquePhone(),
    confirm = true,
    plan = "premium",
    tips = false,
  }: {
    phone?: string;
    confirm?: boolean;
    plan?: "free" | "premium";
    /** Tick the optional tips and updates box (it starts unticked). */
    tips?: boolean;
  } = {},
) {
  const [firstName, ...rest] = name.split(" ");
  await page.goto("/register");
  await page.getByLabel("First name").fill(firstName);
  await page.getByLabel("Last name").fill(rest.join(" "));
  await page.getByLabel("Email", { exact: true }).fill(email);
  await fillPhone(page, phone);
  await passwordInput(page).fill(password);
  await confirmInput(page).fill(password);
  await termsBox(page).check();
  if (tips) {
    await page
      .getByRole("checkbox", { name: /Send me tips and updates by email/ })
      .check();
  }
  await page.getByRole("button", { name: "Create account" }).click();
  if (!confirm) return;
  await confirmEmail(page);
  // New accounts start on Free. Most specs test the full app, so they get a paid plan; the
  // Free plan has its own spec (plans.spec.ts).
  if (plan !== "free") {
    setPlan(email, plan);
    await page.reload();
  }
}

/** Gives an account a plan for a year (or Free), straight in the test database. */
export function setPlan(email: string, plan: "free" | "premium") {
  const sql = (v: string) => `'${v.replaceAll("'", "''")}'`;
  const expires = plan === "free" ? "NULL" : "now() + interval '1 year'";
  execSync("npx prisma db execute --stdin", {
    cwd: path.join(__dirname, "../../../dentivara_backend"),
    env: { ...process.env, DATABASE_URL: process.env.E2E_TEST_DATABASE_URL },
    input: `UPDATE "User" SET plan = ${sql(plan)}, "planExpiresAt" = ${expires} WHERE email = ${sql(email.toLowerCase())};`,
    stdio: "pipe",
  });
}

/** On /verify-email: enters the emailed code (checked as soon as it's in), then waits for the dashboard. */
export async function confirmEmail(page: Page) {
  await afterSubmit(page).toHaveURL(/\/verify-email$/);
  await page.getByLabel("6-digit code").fill(emailCode());
  await afterSubmit(page).toHaveURL(/\/dashboard/);
}

/** The sign-up consent box (Terms of Service and Privacy Policy). */
export const termsBox = (page: Page) =>
  page.getByRole("checkbox", { name: /I agree to the DentiVara Terms/ });

export async function logIn(page: Page, email: string, pass = password) {
  await page.getByLabel("Email", { exact: true }).fill(email);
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
  // Wait for the header: while the loading spinner shows, neither the menu button nor the nav is there.
  await expect(nav.or(menu).first()).toBeVisible({ timeout: 15_000 });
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
