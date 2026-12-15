import { expect, test } from "@playwright/test";
import { afterSubmit, appNav, registerUser, uniqueEmail } from "./helpers";

// The dashboard: the user's own readiness, next four deadlines, applications and saved schools.

test("the dashboard follows what the user saves, tracks and applies to", async ({
  page,
}, testInfo) => {
  await registerUser(page, "Dash Tester", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);

  // A new user: nothing applied to yet, and the next four deadlines of any school.
  const tiles = page.getByRole("list", { name: "Your dashboard at a glance" });
  const tile = (name: RegExp) => tiles.getByRole("link", { name });
  await expect(tile(/0%\s*Readiness score/)).toBeVisible({ timeout: 15_000 });
  await expect(tile(/0\s*Schools applied to\s*0 in/)).toBeVisible();
  const deadlines = page.getByTestId("deadline-row");
  await expect(deadlines).toHaveCount(4);
  const applications = page.getByRole("region", { name: "My applications" });
  await expect(applications).toContainText("aren't tracking any");

  // Save one school, track another, and apply to a third.
  const slugs = await deadlines
    .getByRole("link")
    .evaluateAll((links) =>
      links.map((a) => a.getAttribute("href")!.split("/").pop()!),
    );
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
  await expect(tile(/1\s*School applied to\s*2 in/)).toBeVisible({
    timeout: 15_000,
  });
  await expect(tile(/1\s*Saved school/)).toBeVisible();
  await expect(applications.getByRole("listitem")).toHaveCount(2);
  // The user's own schools come first; the one applied to is no longer listed.
  await expect(deadlines).toHaveCount(4);
  // (Schools can share a date, so the two may come in either order.)
  const row = (slug: string) =>
    deadlines.filter({ has: page.locator(`a[href$="/${slug}"]`) });
  await expect(row(slugs[0])).toContainText("Saved");
  await expect(row(slugs[1])).toContainText("In Apply & Track");
  const firstTwo = await deadlines
    .getByRole("link")
    .evaluateAll((links) =>
      links.slice(0, 2).map((a) => a.getAttribute("href")!.split("/").pop()),
    );
  expect(firstTwo.sort()).toEqual([slugs[0], slugs[1]].sort());
  await expect(
    page.locator(`[data-testid="deadline-row"] a[href$="/${slugs[2]}"]`),
  ).toHaveCount(0);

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
