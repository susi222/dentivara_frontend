import { expect, test } from "@playwright/test";
import {
  afterSubmit,
  appNav,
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

test("the admin pages need a signed-in admin, who signs in on the normal login", async ({
  page,
}) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login\?next=%2Fadmin$/);
  expect((await page.request.get("/api/admin/users")).status()).toBe(401);
});

test("there is one login page: the old admin login address opens it", async ({
  page,
}) => {
  await page.goto("/login");
  await expect(
    page.getByRole("link", { name: /Admin\? Sign in here/ }),
  ).toHaveCount(0);
  await page.goto("/admin/login");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
});
