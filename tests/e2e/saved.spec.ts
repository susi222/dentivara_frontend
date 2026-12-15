import { expect, test, type Page } from "@playwright/test";
import {
  afterSubmit,
  appNav,
  logIn,
  logOut,
  registerUser,
  uniqueEmail,
} from "./helpers";

// Saved schools: save from the school list, see them on the Saved page, keep them across
// reloads and logins, remove them from the details page, and keep them private per user.

async function signUp(
  page: Page,
  project: string,
  email = uniqueEmail(project),
) {
  await registerUser(page, "Saved Tester", email);
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  await page.goto("/schools");
  return email;
}

test("a user can save schools and manage them on the Saved page", async ({
  page,
}, testInfo) => {
  await signUp(page, testInfo.project.name);
  const cards = page.getByTestId("school-card");
  await expect(cards.first()).toBeVisible({ timeout: 15_000 });

  // The Saved page starts empty
  await (
    await appNav(page)
  )
    .getByRole("link", { name: "Saved", exact: true })
    .click();
  await expect(page).toHaveURL(/\/saved$/);
  await expect(page.getByText("No saved schools yet")).toBeVisible();

  // Save two schools from the school list
  await (
    await appNav(page)
  )
    .getByRole("link", { name: "Schools", exact: true })
    .click();
  const first = (await cards.nth(0).getByRole("heading").textContent()) ?? "";
  const second = (await cards.nth(1).getByRole("heading").textContent()) ?? "";
  const saveFirst = page.getByRole("button", { name: `Save ${first}` });
  await saveFirst.click();
  await expect(saveFirst).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: `Save ${second}` }).click();
  await expect(
    page.getByRole("button", { name: `Save ${second}` }),
  ).toHaveAttribute("aria-pressed", "true");

  // Both appear on the Saved page, newest first, and survive a reload
  await (
    await appNav(page)
  )
    .getByRole("link", { name: "Saved", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "2 saved schools" }),
  ).toBeVisible();
  await page.reload();
  const saved = page.getByTestId("school-card");
  await expect(saved).toHaveCount(2);
  await expect(saved.nth(0)).toContainText(second);
  await expect(saved.nth(1)).toContainText(first);

  // Remove one from its details page
  await saved.nth(0).getByRole("link", { name: second }).click();
  // Wait for the details page: the Saved page's own row button has the same name and text.
  await expect(page).toHaveURL(/\/schools\//);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(second);
  const heroSave = page.getByRole("button", { name: `Save ${second}` });
  await expect(heroSave).toHaveAttribute("aria-pressed", "true");
  await expect(heroSave).toHaveText("Saved");
  await heroSave.click();
  await expect(heroSave).toHaveAttribute("aria-pressed", "false");

  // Removing from the Saved page itself drops the card straight away
  await (
    await appNav(page)
  )
    .getByRole("link", { name: "Saved", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "1 saved school" }),
  ).toBeVisible();
  await page.getByRole("button", { name: `Save ${first}` }).click();
  await expect(page.getByText("No saved schools yet")).toBeVisible();
});

test("saved schools are private to each user and kept across logins", async ({
  page,
}, testInfo) => {
  const email = await signUp(page, testInfo.project.name);
  const card = page.getByTestId("school-card").first();
  await expect(card).toBeVisible({ timeout: 15_000 });
  const name = (await card.getByRole("heading").textContent()) ?? "";
  await page.getByRole("button", { name: `Save ${name}` }).click();
  await expect(
    page.getByRole("button", { name: `Save ${name}` }),
  ).toHaveAttribute("aria-pressed", "true");

  // Another user sees an empty list
  await logOut(page);
  await afterSubmit(page).toHaveURL(/\/login/);
  await signUp(page, testInfo.project.name);
  const res = await page.request.get("/api/saved");
  expect((await res.json()).schools).toEqual([]);
  await page.goto("/saved");
  await expect(page.getByText("No saved schools yet")).toBeVisible();

  // The first user still has theirs after logging back in
  await logOut(page);
  await afterSubmit(page).toHaveURL(/\/login/);
  await logIn(page, email);
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  await page.goto("/saved");
  await expect(page.getByTestId("school-card")).toHaveCount(1);
  await expect(page.getByTestId("school-card")).toContainText(name);
});

test("the Saved page requires signing in", async ({ page }) => {
  await page.goto("/saved");
  await expect(page).toHaveURL(/\/login\?next=%2Fsaved$/);
  expect((await page.request.get("/api/saved")).status()).toBe(401);
});
