import { expect, test } from "@playwright/test";
import {
  afterSubmit,
  appNav,
  password,
  registerUser,
  uniqueEmail,
} from "./helpers";

// Admin pages are for admins and super admins only. (Who can do what is covered in detail by the
// backend tests, backend/tests/admin.test.ts.)

test("applicants don't see or open the admin pages", async ({
  page,
}, testInfo) => {
  await registerUser(page, "Plain User", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);

  // No Admin link in the navigation
  const nav = await appNav(page);
  await expect(nav.getByRole("link", { name: "Schools" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Admin" })).toHaveCount(0);

  // Opening /admin shows a refusal, and the data itself is refused too
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { level: 1, name: "Admins only" }),
  ).toBeVisible();
  expect((await page.request.get("/api/admin/users")).status()).toBe(403);
  await page.goto("/admin/users/someone");
  await expect(
    page.getByRole("heading", { level: 1, name: "Admins only" }),
  ).toBeVisible();
});

test("the admin pages need a signed-in admin, who uses the admin login", async ({
  page,
}) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect((await page.request.get("/api/admin/users")).status()).toBe(401);
});

test("the login page links to a separate admin login, which refuses applicants", async ({
  page,
  browser,
}, testInfo) => {
  // An applicant account, made in a separate browser so this page stays signed out.
  const email = uniqueEmail(testInfo.project.name);
  const other = await browser.newPage();
  await registerUser(other, "Plain Applicant", email);
  await afterSubmit(other).toHaveURL(/\/dashboard/);
  await other.close();

  await page.goto("/login");
  await page.getByRole("link", { name: /Admin\? Sign in here/ }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Admin login" }),
  ).toBeVisible();

  // Scoped to the admin form: Next.js may keep the applicant login alive but hidden.
  const form = page
    .locator("form")
    .filter({ has: page.getByLabel("Admin email") });
  await form.getByLabel("Admin email").fill(email);
  await form.locator("#password").fill(password);
  await page.getByRole("button", { name: "Sign in to admin" }).click();
  await afterSubmit(
    page.getByText("This login is for DentiVara admins."),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to the applicant login" }).click();
  await expect(page).toHaveURL(/\/login$/);
});
