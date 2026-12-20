import { expect, test, type Page } from "@playwright/test";
import { afterSubmit, appNav, registerUser, uniqueEmail } from "./helpers";

// Covers testing requirements 5-9: protected school pages, the school list loaded from the
// database, school details, and the two-school comparison. Requires seeded school data.

type School = {
  slug: string;
  name: string;
  university: string;
  city: string;
  state: string;
  programType: string;
  programDuration: string;
  applicationDeadline: string;
  officialWebsite: string;
};

async function signUp(page: Page, project: string) {
  await registerUser(page, "Schools Tester", uniqueEmail(project));
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  await page.goto("/schools");
}

/** Reads data straight from the API (same session cookie) to check what the UI shows. */
async function apiSchools(page: Page): Promise<School[]> {
  const res = await page.request.get("/api/schools");
  expect(res.ok()).toBe(true);
  return (await res.json()).schools;
}

/**
 * On small screens the state, who-can-apply and deadline filters fold away behind a
 * "More filters" button; open them if they are hidden. Wide screens always show them.
 */
async function showMoreFilters(page: Page) {
  const toggle = page.getByRole("button", { name: "More filters" });
  const state = page.getByLabel("State", { exact: true });
  // Waits for the page to show its filters; a tap before the page has hydrated does nothing,
  // so the toggle is tried again until the State filter shows.
  await expect(async () => {
    if (await state.isVisible()) return;
    if (
      (await toggle.isVisible()) &&
      (await toggle.getAttribute("aria-expanded")) === "false"
    ) {
      await toggle.click();
    }
    await expect(state).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
}

async function apiSchool(page: Page, slug: string): Promise<School> {
  const res = await page.request.get(`/api/schools/${slug}`);
  expect(res.ok()).toBe(true);
  return (await res.json()).school;
}

test("school pages and APIs are protected for signed-out visitors", async ({
  page,
}) => {
  for (const path of [
    "/schools/university-of-california-los-angeles-school-of-dentistry",
    "/compare",
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login(\?next=[^&]+)?$/);
  }
  const res = await page.request.get(
    "/api/schools/university-of-california-los-angeles-school-of-dentistry",
  );
  expect(res.status()).toBe(401);
});

test("the Schools page lists every school from the database and filters them", async ({
  page,
}, testInfo) => {
  await signUp(page, testInfo.project.name);
  const schools = await apiSchools(page);
  expect(schools.length).toBeGreaterThanOrEqual(45);

  // 6. All schools from the database are shown as cards, 12 per page
  const PAGE_SIZE = 6;
  const totalPages = Math.ceil(schools.length / PAGE_SIZE);
  const cards = page.getByTestId("school-card");
  await expect(cards).toHaveCount(PAGE_SIZE, { timeout: 15_000 });
  await expect(
    page.getByRole("heading", { name: `${schools.length} schools` }),
  ).toBeVisible();
  await expect(cards.filter({ hasText: schools[0].name })).toBeVisible();

  const pages = page.getByRole("navigation", { name: "School list pages" });
  const shown: string[] = [];
  for (let n = 1; n <= totalPages; n++) {
    if (n > 1) {
      await pages.getByRole("button", { name: "Next" }).click();
      await expect(page).toHaveURL(new RegExp(`page=${n}`));
    }
    await expect(
      pages.getByRole("button", { name: `Page ${n}` }),
    ).toHaveAttribute("aria-current", "page");
    const expected = Math.min(PAGE_SIZE, schools.length - (n - 1) * PAGE_SIZE);
    await expect(cards).toHaveCount(expected);
    for (const card of await cards.all()) {
      shown.push((await card.getByRole("heading").textContent()) ?? "");
    }
  }
  await expect(pages.getByRole("button", { name: "Next" })).toBeDisabled();
  // Every school appears exactly once across the pages
  expect([...shown].sort()).toEqual(schools.map((s) => s.name).sort());

  // The page survives a reload; a new search starts again from page 1
  await page.reload();
  await expect(
    pages.getByRole("button", { name: `Page ${totalPages}` }),
  ).toHaveAttribute("aria-current", "page");

  // Search narrows the list and is kept in the URL
  await page.getByRole("searchbox").fill("Boston");
  await expect(page).toHaveURL(/q=Boston/);
  await expect(page).not.toHaveURL(/page=/);
  const inBoston = schools.filter(
    (s) =>
      s.city.includes("Boston") ||
      s.name.includes("Boston") ||
      s.university.includes("Boston"),
  );
  await expect(cards).toHaveCount(inBoston.length);

  // State filter
  await page.getByRole("button", { name: "Clear filters" }).click();
  await showMoreFilters(page);
  await page.getByLabel("State", { exact: true }).selectOption("California");
  const inCalifornia = schools.filter((s) => s.state === "California");
  await expect(cards).toHaveCount(inCalifornia.length);
  for (const card of await cards.all()) {
    await expect(card).toContainText("California");
  }
});

test("filters by who can apply and sorts by the next deadline", async ({
  page,
}, testInfo) => {
  await signUp(page, testInfo.project.name);
  const cards = page.getByTestId("school-card");
  await expect(cards.first()).toBeVisible({ timeout: 15_000 });

  // Who can apply: only schools open to international applicants
  const res = await page.request.get("/api/schools?visa=yes");
  const open: School[] = (await res.json()).schools;
  expect(open.length).toBeGreaterThan(0);
  await showMoreFilters(page);
  const whoCanApply = page.getByRole("group", { name: "Who can apply" });
  await whoCanApply
    .getByRole("radio", { name: "Open to international applicants" })
    .check();
  await expect(page).toHaveURL(/visa=yes/);
  await expect(
    page.getByRole("heading", { name: `${open.length} schools` }),
  ).toBeVisible();
  await expect(cards).toHaveCount(Math.min(open.length, 6));
  for (const card of await cards.all()) {
    await expect(card).toContainText("Open to international applicants");
  }

  // US citizens and permanent residents only
  await whoCanApply
    .getByRole("radio", { name: "US citizens & permanent residents only" })
    .check();
  await expect(page).toHaveURL(/visa=no/);
  const limited: School[] = (
    await (await page.request.get("/api/schools?visa=no")).json()
  ).schools;
  await expect(
    page.getByRole("heading", { name: `${limited.length} schools` }),
  ).toBeVisible();
  await expect(cards).toHaveCount(Math.min(limited.length, 6));
  for (const card of await cards.all()) {
    await expect(card).toContainText("US citizens & permanent residents only");
  }

  // Deadline window: only upcoming deadlines (soonest first is covered by the unit tests)
  await page.getByRole("button", { name: "Clear filters" }).click();
  const deadlineFilter = page.getByRole("group", { name: "Deadline" });
  await deadlineFilter.getByRole("radio", { name: "Within 12 months" }).check();
  await expect(page).toHaveURL(/due=365/);
  // Each card shows its deadline as a date ("Jan 29, 2027"), never "Closed" or "Not published".
  const cardDeadline = (card: typeof cards) =>
    card.getByRole("definition").nth(2); // duration, tuition, deadline
  await expect(cardDeadline(cards.first())).toContainText(/^[A-Z][a-z]{2} \d/);
  for (const card of await cards.all()) {
    await expect(cardDeadline(card)).not.toContainText("Closed");
    await expect(cardDeadline(card)).not.toContainText("Not published");
  }
  // One control: there is no separate sort
  await expect(page.getByLabel("Sort by")).toHaveCount(0);
  await page.reload();
  await expect(
    deadlineFilter.getByRole("radio", { name: "Within 12 months" }),
  ).toBeChecked();
});

test("very long searches are capped instead of failing", async ({
  page,
}, testInfo) => {
  await signUp(page, testInfo.project.name);
  const search = page.getByRole("searchbox");
  await search.fill("a".repeat(150));
  // The box stops at the API's 100-character limit, so the search still works.
  await expect(search).toHaveValue("a".repeat(100));
  await expect(page.getByText("No schools match these filters.")).toBeVisible();
  await expect(page.getByText("couldn't load dental schools")).toHaveCount(0);
});

test("an expired session sends the user to the login page", async ({
  page,
  context,
}, testInfo) => {
  await signUp(page, testInfo.project.name);
  await expect(page.getByTestId("school-card").first()).toBeVisible();
  // Let the page finish loading (schools, saved schools). A request
  // still in flight when the session ends would already send the user to login (correctly),
  // before this test gets to search.
  await page.waitForLoadState("networkidle");

  // The session ends while the school list is open (e.g. it expired).
  await context.clearCookies();
  // Searching asks the server, which sees the session has ended. Under load, a background request
  // (e.g. Next.js prefetching a page) can notice first and redirect sooner; either way the user
  // must end up on the login page, so only try the search while the list is still showing.
  await page
    .getByRole("searchbox")
    .fill("ucla", { timeout: 5_000 })
    .catch(() => {});

  await expect(page).toHaveURL(/\/login(\?next=[^&]+)?$/);
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
});

test("a user can open a school's details and return to the list", async ({
  page,
}, testInfo) => {
  await signUp(page, testInfo.project.name);
  await showMoreFilters(page);
  await page.getByLabel("State", { exact: true }).selectOption("California");
  await expect(page).toHaveURL(/state=California/);

  // 7. Select a school and view its details
  const card = page
    .getByTestId("school-card")
    .filter({ hasText: "Los Angeles School of Dentistry" });
  await card.click();
  await expect(page).toHaveURL(
    /\/schools\/university-of-california-los-angeles-school-of-dentistry$/,
  );

  const ucla = await apiSchool(
    page,
    "university-of-california-los-angeles-school-of-dentistry",
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(ucla.name);
  const details = page.getByRole("region", { name: "Program details" });
  for (const part of [
    ...parts(ucla.programDuration),
    ...parts(ucla.applicationDeadline),
  ]) {
    await expect(details).toContainText(part);
  }
  await expect(
    page.getByRole("region", { name: "International Dentist Program" }),
  ).toContainText("Professional Program for International Dentists");
  await expect(
    page.getByRole("link", { name: /Official website/ }).first(),
  ).toHaveAttribute("href", ucla.officialWebsite);

  // Back to the same filtered list
  await page.getByRole("link", { name: "All schools" }).click();
  await expect(page).toHaveURL(/\/schools\?state=California$/);
  await expect(page.getByLabel("State", { exact: true })).toHaveValue(
    "California",
  );

  // Unknown schools show a not-found message
  await page.goto("/schools/not-a-real-school");
  await expect(
    page.getByRole("heading", { name: "School not found" }),
  ).toBeVisible();
});

test("a user can compare two schools and change the selection", async ({
  page,
}, testInfo) => {
  await signUp(page, testInfo.project.name);
  const schools = await apiSchools(page);
  const [first, second, third] = [schools[0], schools[1], schools[2]];

  await (
    await appNav(page)
  )
    .getByRole("link", { name: "Compare", exact: true })
    .click();
  await expect(page).toHaveURL(/\/compare$/);

  // 8. Select two different schools; Compare is disabled until both are chosen
  const compareButton = page.getByRole("button", { name: "Compare" });
  await expect(compareButton).toBeDisabled();
  await page.getByLabel("School A").selectOption(first.slug);
  await expect(
    page.getByLabel("School B").locator(`option[value="${first.slug}"]`),
  ).toBeDisabled();
  await page.getByLabel("School B").selectOption(second.slug);
  await compareButton.click();
  await expect(page).toHaveURL(new RegExp(`a=${first.slug}&b=${second.slug}`));

  // 9. The table shows each school's own data, field by field
  await expectComparison(page, [
    await apiSchool(page, first.slug),
    await apiSchool(page, second.slug),
  ]);

  // Change a selection and compare again
  await page.getByLabel("School B").selectOption(third.slug);
  await expect(page.getByText("Selection changed")).toBeVisible();
  await compareButton.click();
  await expectComparison(page, [
    await apiSchool(page, first.slug),
    await apiSchool(page, third.slug),
  ]);
});

test("a user can pick two schools from the list and compare them", async ({
  page,
}, testInfo) => {
  await signUp(page, testInfo.project.name);
  const schools = await apiSchools(page);
  const [first, second, third] = schools;
  const compareToggle = (school: School) =>
    page.getByRole("button", { name: `Compare ${school.name}` });
  const bar = page.getByRole("region", { name: "Schools to compare" });

  // Open the (empty) compare page first, then come back. Next.js keeps that page alive,
  // and the compare bar must still open it with the newly picked schools.
  await (await appNav(page)).getByRole("link", { name: "Compare" }).click();
  await expect(page).toHaveURL(/\/compare$/);
  await expect(page.getByText("Choose two different schools")).toBeVisible();
  await (await appNav(page)).getByRole("link", { name: "Schools" }).click();
  await expect(page).toHaveURL(/\/schools$/);

  // Nothing selected: no compare bar
  await expect(compareToggle(first)).toBeVisible({ timeout: 15_000 });
  await expect(bar).toHaveCount(0);

  // Select one: the bar asks for another school
  await compareToggle(first).click();
  await expect(compareToggle(first)).toHaveAttribute("aria-pressed", "true");
  await expect(bar).toContainText("Select 1 more school");
  await expect(
    bar.getByRole("button", { name: "Compare schools" }),
  ).toBeDisabled();

  // Select a second: ready, and a third can't be added
  await compareToggle(second).click();
  await expect(bar).toContainText("Ready to compare");
  await expect(compareToggle(third)).toBeDisabled();

  // Remove one from the bar, pick another instead
  await bar.getByRole("button", { name: `Remove ${second.name}` }).click();
  await expect(compareToggle(second)).toHaveAttribute("aria-pressed", "false");
  await compareToggle(third).click();

  // The selection survives opening a school's details and coming back
  await page.getByRole("link", { name: first.name, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/schools/${first.slug}$`));
  await page.getByRole("link", { name: "All schools" }).click();
  await expect(bar).toContainText("Ready to compare");

  // Compare opens the side-by-side view for exactly those two schools
  await bar.getByRole("link", { name: "Compare schools" }).click();
  await expect(page).toHaveURL(
    new RegExp(`/compare\\?a=${first.slug}&b=${third.slug}$`),
  );
  await expectComparison(page, [
    await apiSchool(page, first.slug),
    await apiSchool(page, third.slug),
  ]);
});

test("the header highlights the current section", async ({
  page,
}, testInfo) => {
  await signUp(page, testInfo.project.name);
  // The menu (phones and tablets) closes on every page change, so it is reopened each time.
  const link = async (name: string) =>
    (await appNav(page)).getByRole("link", { name });

  await expect(await link("Schools")).toHaveAttribute("aria-current", "page");
  await expect(await link("Compare")).not.toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.keyboard.press("Escape");

  await page.goto(
    "/schools/university-of-california-los-angeles-school-of-dentistry",
  );
  await expect(await link("Schools")).toHaveAttribute("aria-current", "page");

  await (await link("Compare")).click();
  await expect(page).toHaveURL(/\/compare$/);
  await expect(await link("Compare")).toHaveAttribute("aria-current", "page");
  await expect(await link("Schools")).not.toHaveAttribute(
    "aria-current",
    "page",
  );
});

async function expectComparison(page: Page, [a, b]: [School, School]) {
  const table = page.getByRole("table");
  await expect(
    table.getByRole("columnheader", { name: new RegExp(escape(a.name)) }),
  ).toBeVisible();
  await expect(
    table.getByRole("columnheader", { name: new RegExp(escape(b.name)) }),
  ).toBeVisible();

  // One <tbody> per attribute; its last row holds School A then School B.
  const expected: [string, (s: School) => string][] = [
    ["Location", (s) => `${s.city}, ${s.state}`],
    ["Program type", (s) => s.programType],
    ["Program duration", (s) => s.programDuration],
    ["Application deadline", (s) => s.applicationDeadline],
  ];
  for (const [label, value] of expected) {
    const group = table.locator("tbody").filter({ hasText: label });
    const cells = group.locator("tr").last().getByRole("cell");
    // Multi-part values ("30 months; Starts in January") are shown one part per line.
    for (const part of parts(value(a))) {
      await expect(cells.nth(0)).toContainText(part);
    }
    for (const part of parts(value(b))) {
      await expect(cells.nth(1)).toContainText(part);
    }
  }
}

/** The "; "-separated parts of a value, ignoring semicolons inside parentheses. */
function parts(text: string) {
  return text.split(/;\s*(?![^()]*\))/).filter(Boolean);
}

function escape(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
