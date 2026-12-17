import { expect, test } from "@playwright/test";
import { afterSubmit, appNav, registerUser, uniqueEmail } from "./helpers";

// The dashboard: the readiness, interview and bench test scores, then the deadlines in tabs
// (this week, this month, 3 months, passed), each school tagged with what the user did.

test("the dashboard follows what the user saves, tracks and applies to", async ({
  page,
}, testInfo) => {
  await registerUser(page, "Dash Tester", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);

  // A new user: three scores at 0.
  const scores = page.getByRole("list", { name: "Your scores" });
  for (const name of ["Readiness", "Interview", "Bench test"]) {
    await expect(
      scores.getByRole("link", { name: new RegExp(`^0%\\s*${name}`) }),
    ).toBeVisible({ timeout: 15_000 });
  }
  await expect(scores).not.toContainText("Application readiness");

  const tab = (name: string) => page.getByRole("tab", { name, exact: true });
  const rows = page.getByTestId("deadline-row");
  await expect(tab("3 months")).toHaveAttribute("aria-selected", "true");
  await tab("3 months").click();
  await expect(rows.first()).toContainText(/days? left|Today/);
  await tab("Passed").click();
  await expect(rows.first()).toContainText(/days? ago/);
  await expect(rows.filter({ hasText: /Saved|Applied|Tracking/ })).toHaveCount(
    0,
  );

  // Save one school, track another, and apply to a third.
  const all = (
    (await (await page.request.get("/api/schools")).json()) as {
      schools: { slug: string; deadlineDate: string }[];
    }
  ).schools.filter((s) => s.deadlineDate);
  const slugs = all.map((s) => s.slug);
  const headers = { origin: new URL(page.url()).origin };
  const ok = async (method: string, path: string, data?: object) => {
    const res = await page.request.fetch(path, { method, data, headers });
    expect(res.ok(), `${method} ${path}`).toBe(true);
  };
  await ok("PUT", `/api/saved/${slugs[0]}`);
  await ok("PUT", `/api/applications/${slugs[1]}`);
  await ok("PUT", `/api/applications/${slugs[2]}`);
  await ok("PATCH", `/api/applications/${slugs[2]}`, { submitted: true });
  await page.reload();
  await expect(scores).toBeVisible({ timeout: 15_000 });

  // Each school appears once, in one of the tabs, with its tag.
  const findRow = async (slug: string) => {
    for (const name of ["1 month", "3 months", "Passed"]) {
      await tab(name).click();
      const more = page.getByRole("button", { name: /^Show all/ });
      if (await more.isVisible()) await more.click();
      const row = rows.filter({ has: page.locator(`a[href$="/${slug}"]`) });
      if (await row.count()) return row;
    }
    return null;
  };
  for (const [slug, tag] of [
    [slugs[0], "Saved"],
    [slugs[1], "Tracking"],
    [slugs[2], "Applied"],
  ]) {
    const row = await findRow(slug);
    if (row) {
      await expect(row).toHaveCount(1);
      await expect(row).toContainText(tag);
    }
  }

  // Saved and Applied list the user's own schools with their deadlines, passed or not.
  const which = page.getByRole("group", { name: "Which schools" });
  const scope = (name: string) =>
    which.getByRole("button", { name: new RegExp(`^${name}`) });
  await expect(scope("Saved")).toContainText("1");
  await expect(scope("Applied")).toContainText("1");
  await scope("Saved").click();
  await expect(page.getByRole("tab")).toHaveCount(0);
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(/days? (left|ago)|Today/);
  await expect(
    rows.filter({ has: page.locator(`a[href$="/${slugs[0]}"]`) }),
  ).toHaveCount(1);
  // Apply & Track lists every tracked school, saying which are applied to.
  await expect(scope("Apply & Track")).toContainText("2");
  await scope("Apply & Track").click();
  await expect(rows).toHaveCount(2);
  await expect(
    rows.filter({ has: page.locator(`a[href$="/${slugs[1]}"]`) }),
  ).toContainText("Not applied yet");
  await expect(
    rows.filter({ has: page.locator(`a[href$="/${slugs[2]}"]`) }),
  ).toContainText("Applied");
  await scope("Applied").click();
  await expect(rows).toHaveCount(1);
  await expect(
    rows.filter({ has: page.locator(`a[href$="/${slugs[2]}"]`) }),
  ).toHaveCount(1);
  // The choice is remembered.
  await page.reload();
  await expect(scope("Applied")).toHaveAttribute("aria-pressed", "true", {
    timeout: 15_000,
  });
  await scope("All schools").click();
  await expect(tab("3 months")).toBeVisible();

  // The school list has its own page, and old dashboard links with filters open it.
  await (
    await appNav(page)
  )
    .getByRole("link", { name: "Schools", exact: true })
    .click();
  await expect(page).toHaveURL(/\/schools$/);
  await page.goto("/dashboard?state=California");
  await expect(page).toHaveURL(/\/schools\?state=California$/);
});

test("the dashboard warns when the user's own schools close within two weeks", async ({
  page,
}, testInfo) => {
  // A week before two yearly January 1 deadlines.
  await page.clock.install({
    time: new Date(new Date().getFullYear(), 11, 25),
  });
  await registerUser(page, "Alert Tester", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  const alert = page.getByRole("region", { name: /close/ });
  await expect(page.getByTestId("deadline-row").first()).toBeVisible({
    timeout: 15_000,
  });
  // No schools of their own yet: no warning, even though other schools close soon.
  await expect(alert).toHaveCount(0);

  const january = (
    (await (await page.request.get("/api/schools")).json()) as {
      schools: { slug: string; name: string; deadlineDate: string }[];
    }
  ).schools.filter((s) => s.deadlineDate === "--01-01");
  expect(january.length).toBeGreaterThanOrEqual(2);
  const headers = { origin: new URL(page.url()).origin };
  const ok = async (method: string, path: string, data?: object) => {
    const res = await page.request.fetch(path, { method, data, headers });
    expect(res.ok(), `${method} ${path}`).toBe(true);
  };
  await ok("PUT", `/api/saved/${january[0].slug}`);
  await ok("PUT", `/api/applications/${january[1].slug}`);
  await page.reload();
  await expect(alert).toBeVisible({ timeout: 15_000 });
  await expect(alert).toContainText("2 of your schools close within 14 days");
  await expect(alert).toContainText(january[0].name);
  await expect(alert).toContainText(january[1].name);
  await expect(alert).toContainText("7 days left");

  // Once applied to, a school no longer needs a warning.
  await ok("PATCH", `/api/applications/${january[1].slug}`, {
    submitted: true,
  });
  await page.reload();
  await expect(alert).toContainText("One of your schools closes soon", {
    timeout: 15_000,
  });
  await expect(alert).not.toContainText(january[1].name);
});

test("the dashboard remembers the deadlines tab the user picked", async ({
  page,
}, testInfo) => {
  await registerUser(page, "Tab Tester", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  const tab = (name: string) => page.getByRole("tab", { name, exact: true });
  await expect(tab("3 months")).toHaveAttribute("aria-selected", "true", {
    timeout: 15_000,
  });
  await tab("1 week").click();
  await page.reload();
  await expect(tab("1 week")).toHaveAttribute("aria-selected", "true", {
    timeout: 15_000,
  });
  await tab("Passed").click();
  await page.reload();
  await expect(tab("Passed")).toHaveAttribute("aria-selected", "true", {
    timeout: 15_000,
  });
});
