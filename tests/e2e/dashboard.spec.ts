import { expect, test } from "@playwright/test";
import { afterSubmit, appNav, registerUser, uniqueEmail } from "./helpers";

// The dashboard: three scores, the user's schools in numbers, and three boxes of deadlines
// (saved, applied to, not saved) that open to list the schools.

test("the dashboard follows what the user saves, tracks and applies to", async ({
  page,
}, testInfo) => {
  await registerUser(page, "Dash Tester", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);

  // A new user: scores at 0 and no schools of their own yet.
  const scores = page.getByRole("list", { name: "Your scores" });
  const schools = page.getByRole("list", { name: "Your schools" });
  await expect(
    scores.getByRole("link", { name: /0%\s*Requirements score/ }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(
    scores.getByRole("link", { name: /–\s*Application readiness/ }),
  ).toBeVisible();
  await expect(
    scores.getByRole("link", { name: /0%\s*Interview\s*0%\s*Bench test/ }),
  ).toBeVisible();
  await expect(schools).toContainText(
    /0\s*Saved schools.*0\s*In Apply & Track.*0\s*Applied/,
  );

  // Each box opens to list its schools.
  const box = (id: string) => page.getByTestId(`deadlines-${id}`);
  const rows = (id: string) => box(id).getByTestId("deadline-row");
  const open = (id: string) => box(id).locator("summary").click();
  await open("saved");
  await expect(box("saved")).toContainText("haven't saved any schools");
  await open("not-saved");
  await expect(rows("not-saved").first()).toBeVisible();
  await expect(rows("not-saved").first()).toContainText(
    /days left|Today|Tomorrow/,
  );

  // Save one school, track another, and apply to a third.
  const slugs = (
    (await (await page.request.get("/api/schools")).json()) as {
      schools: { slug: string }[];
    }
  ).schools.map((s) => s.slug);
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
  await expect(schools).toContainText(
    /1\s*Saved schools.*2\s*In Apply & Track.*1\s*Applied/,
    { timeout: 15_000 },
  );
  await expect(
    page.getByRole("list", { name: "Your deadlines" }),
  ).toContainText(/1\s*Completed.*Closed/);
  // Each school is in exactly one box.
  const row = (id: string, slug: string) =>
    rows(id).filter({ has: page.locator(`a[href$="/${slug}"]`) });
  for (const id of ["saved", "applied", "not-saved"]) await open(id);
  await expect(rows("saved")).toHaveCount(1);
  await expect(row("saved", slugs[0])).toBeVisible();
  await expect(rows("applied")).toHaveCount(1);
  await expect(row("applied", slugs[2])).toContainText("Applied");
  await expect(row("not-saved", slugs[1])).toContainText("In Apply & Track");
  await expect(row("not-saved", slugs[0])).toHaveCount(0);
  await expect(row("not-saved", slugs[2])).toHaveCount(0);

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
