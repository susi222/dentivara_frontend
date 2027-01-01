import { execSync } from "node:child_process";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import {
  afterSubmit,
  logIn,
  logOut,
  registerUser,
  setPlan,
  uniqueEmail,
} from "./helpers";

// The Free plan's limits as an applicant sees them, and a super admin giving a plan by hand.
// Screenshots go to test-results when SCREENSHOTS is set.

const shot = (page: Page, name: string, project: string) =>
  process.env.SCREENSHOTS
    ? page.screenshot({
        path: `${process.env.SCREENSHOTS}/plans-${name}-${project}.png`,
        fullPage: true,
      })
    : Promise.resolve();

test("the Free plan shows samples, with Upgrade for the rest", async ({
  page,
}, info) => {
  test.setTimeout(150_000);
  await registerUser(page, "Free Tester", uniqueEmail(info.project.name), {
    plan: "free",
  });

  // Schools: 5 in full, the rest locked.
  await page.goto("/schools");
  await expect(page.getByText(/Free plan:/)).toBeVisible();
  const cards = page.getByTestId("school-card");
  await expect(cards.first()).toBeVisible({ timeout: 20_000 });
  await shot(page, "schools", info.project.name);
  const lockedCard = page.locator("[data-locked]").first();
  await expect(lockedCard).toBeVisible();
  await expect(
    lockedCard.getByText("Paid plans", { exact: true }),
  ).toBeVisible();

  // A locked school's page (opened by URL, as a shared link would be): name and place only.
  const res = await page.request.get("/api/schools");
  const { schools } = (await res.json()) as {
    schools: { slug: string; name: string; locked?: boolean }[];
  };
  const locked = schools.filter((s) => s.locked);
  const unlocked = schools.filter((s) => !s.locked);
  expect(unlocked).toHaveLength(5);
  await page.goto(`/schools/${locked[0].slug}`);
  await expect(
    page.getByText("Full details are in the paid plans"),
  ).toBeVisible();
  await shot(page, "locked-school", info.project.name);

  // Save 2 schools; the third asks to upgrade.
  for (const school of unlocked.slice(0, 2)) {
    await page.goto(`/schools/${school.slug}`);
    await page.getByRole("button", { name: `Save ${school.name}` }).click();
    await expect(
      page.getByRole("button", { name: `Save ${school.name}` }),
    ).toHaveAttribute("aria-pressed", "true");
  }
  await page.waitForTimeout(500);
  await page.goto(`/schools/${unlocked[2].slug}`);
  await page.getByRole("button", { name: `Save ${unlocked[2].name}` }).click();
  const dialog = page.getByRole("dialog", { name: "Upgrade to continue" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/save up to 2 schools/)).toBeVisible();
  await shot(page, "upgrade-dialog", info.project.name);
  await dialog.getByRole("button", { name: "Not now" }).click();
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("button", { name: `Save ${unlocked[2].name}` }),
  ).toHaveAttribute("aria-pressed", "false");

  // Interview prep: 2 samples each, the course locked.
  await page.goto("/interview-prep");
  const bench = page.getByRole("region", { name: "Bench Test Prep" });
  await expect(bench.getByText("Paid plans", { exact: true })).toBeVisible({
    timeout: 15_000,
  });
  await expect(bench.getByRole("checkbox")).toHaveCount(2);
  await expect(
    page.getByRole("link", { name: "Upgrade", exact: true }),
  ).toHaveCount(2);
  await shot(page, "interview", info.project.name);

  // My Requirements: TOEFL, credential evaluation and documents are blurred.
  await page.goto("/preparation");
  const toefl = page.locator("section#toefl");
  await expect(toefl.getByText("Paid plans", { exact: true })).toBeVisible({
    timeout: 15_000,
  });
  await expect(toefl.getByRole("link", { name: "Upgrade" })).toBeVisible();
  await expect(
    page.locator("section#exams").getByText("Paid plans", { exact: true }),
  ).toHaveCount(0);
  await shot(page, "requirements", info.project.name);

  // My plan.
  await page.goto("/plan");
  await expect(
    page.getByRole("heading", { name: "Free", level: 2 }),
  ).toBeVisible();
  await expect(page.getByText("Nothing bought yet.")).toBeVisible();
  await shot(page, "my-plan-free", info.project.name);
});

test("after dropping to Free, TOEFL entered while paid can be cleared, not changed", async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  const email = uniqueEmail(info.project.name);
  await registerUser(page, "Downgrade Tester", email);
  const profile = async () =>
    (
      (await (await page.request.get("/api/profile")).json()) as {
        profile: { toeflStatus: string; toeflIbtScore: number | null };
      }
    ).profile;
  // Entered on the paid plan.
  const paid = await page.request.patch("/api/profile", {
    data: { toeflStatus: "done", toeflIbtScore: 105 },
  });
  expect(paid.status()).toBe(200);

  setPlan(email, "free");
  // Free can't change it...
  const changed = await page.request.patch("/api/profile", {
    data: { toeflIbtScore: 110 },
  });
  expect(changed.status()).toBe(402);

  // ...but can clear it from the locked section.
  await page.goto("/preparation");
  const toefl = page.locator("section#toefl");
  const clear = toefl.getByRole("button", { name: "Clear what I entered" });
  await expect(clear).toBeVisible({ timeout: 15_000 });
  page.once("dialog", (dialog) => void dialog.accept());
  await clear.click();
  await afterSubmit(page.getByText("All changes saved")).toBeVisible();
  expect(await profile()).toMatchObject({
    toeflStatus: "not_started",
    toeflIbtScore: null,
  });
  await expect(clear).toBeHidden();
  // Nothing entered in the other paid sections, so nothing to clear there.
  await expect(
    page.locator("section#documents").getByRole("button", {
      name: "Clear what I entered",
    }),
  ).toHaveCount(0);
});

test("a super admin gives Pro; the applicant sees it and every school", async ({
  page,
  browser,
}, info) => {
  test.setTimeout(150_000);
  const applicant = uniqueEmail(info.project.name);
  await registerUser(page, "Plan Buyer", applicant, { plan: "free" });

  const admin = {
    email: `plans-super-${info.project.name}@example.com`,
    pass: "PlansSuper2026!",
  };
  try {
    execSync(`npm run admin:create -- ${admin.email} Plan Admin`, {
      cwd: path.join(__dirname, "../../../dentivara_backend"),
      env: {
        ...process.env,
        DATABASE_URL: process.env.E2E_TEST_DATABASE_URL,
        SUPER_ADMIN_PASSWORD: admin.pass,
      },
      stdio: "pipe",
    });
  } catch {
    // Already there from an earlier run.
  }

  const adminPage = await (await browser.newContext()).newPage();
  await adminPage.goto("/login");
  await logIn(adminPage, admin.email, admin.pass);
  await afterSubmit(adminPage).toHaveURL(/\/admin$/);
  const list = await adminPage.request.get(
    `/api/admin/users?q=${encodeURIComponent(applicant)}`,
  );
  const { users } = (await list.json()) as { users: { id: string }[] };
  await adminPage.goto(`/admin/users/${users[0].id}`);
  const plan = adminPage.getByRole("region", { name: /Plan:/ });
  await expect(plan.getByRole("heading", { name: "Plan: Free" })).toBeVisible();
  await plan
    .getByLabel("Give a plan or service")
    .selectOption({ label: "Pro plan ($1,499, 1 year)" });
  adminPage.once("dialog", (d) => void d.accept());
  await plan.getByRole("button", { name: "Give" }).click();
  await expect(plan.getByRole("heading", { name: /Plan: Pro/ })).toBeVisible();
  await expect(plan.getByText("Pro plan", { exact: true })).toBeVisible();
  await shot(adminPage, "admin-plan", info.project.name);

  // The applicant, on their next page: Pro, with every school open.
  await page.goto("/plan");
  await expect(
    page.getByRole("heading", { name: "Pro" }).first(),
  ).toBeVisible();
  await expect(page.getByText("Active")).toBeVisible();
  await shot(page, "my-plan-pro", info.project.name);
  const res = await page.request.get("/api/schools");
  const { schools } = (await res.json()) as {
    schools: { locked?: boolean }[];
  };
  expect(schools.some((s) => s.locked)).toBe(false);

  // The super admin ends it: back to Free.
  adminPage.once("dialog", (d) => void d.accept());
  await plan.getByRole("button", { name: "End plan" }).click();
  await expect(plan.getByRole("heading", { name: "Plan: Free" })).toBeVisible();
  await expect(plan.getByText("Ended early")).toBeVisible();
  await page.goto("/plan");
  await expect(
    page.getByRole("heading", { name: "Free", level: 2 }),
  ).toBeVisible();

  // A new end date brings the plan back, until that date.
  const until = new Date(Date.now() + 90 * 86_400_000);
  const day = until.toISOString().slice(0, 10);
  const shown = new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  await plan.getByRole("button", { name: "Change end date" }).click();
  await plan.getByLabel("New end date").fill(day);
  await shot(adminPage, "admin-end-date", info.project.name);
  await plan.getByRole("button", { name: "Save" }).click();
  await expect(
    plan.getByText(`The Pro plan now ends on ${shown}.`),
  ).toBeVisible();
  await expect(plan.getByRole("heading", { name: /Plan: Pro/ })).toBeVisible();
  await expect(
    plan.getByRole("listitem").getByText(`Ends ${shown}`),
  ).toBeVisible();
  await page.goto("/plan");
  await expect(page.getByText(shown).first()).toBeVisible();
  await expect(page.getByText("Active")).toBeVisible();

  // The activity log names what changed.
  await adminPage.goto("/admin/activity");
  await expect(
    adminPage.getByText(/changed .*plan end date/).first(),
  ).toBeVisible();
  await logOut(page);
});
