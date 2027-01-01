import { execSync } from "node:child_process";
import path from "node:path";
import {
  expect,
  test,
  type APIRequestContext,
  type Browser,
  type Locator,
  type Page,
} from "@playwright/test";
import {
  afterSubmit,
  logIn,
  logOut,
  password,
  registerUser,
  uniquePhone,
} from "./helpers";

/*
 * 25 accounts with mixed roles and statuses, end to end:
 *
 *   2 super admins  - created with the terminal command (npm run admin:create)
 *   5 admins        - added by a super admin on the Admins page; then active, active,
 *                     suspended, password reset and removed
 *   18 applicants   - sign up on the website; 5 profile levels (just signed up → ready),
 *                     9 application stages (not applying → accepted / waitlisted / rejected),
 *                     and account statuses active, suspended, suspended then reactivated,
 *                     password reset and deleted
 *
 * Each role is checked for what it can and can't do, and the admin pages (lists, filters,
 * CSV downloads, the activity log) are checked against what every account did.
 *
 * Runs once (desktop), in file order; the test database is emptied before each run.
 */

const ID = `team-${process.env.E2E_RUN_ID}`;
const email = (who: string) => `${ID}-${who}@example.com`;
// The tests after the "25 users" group use their own prefix, so the group's counts (which
// search for ID) never include their accounts, whatever order the tests run in.
const SOLO = `solo-${process.env.E2E_RUN_ID}-`;
const soloEmail = (who: string) => `${SOLO}${who}@example.com`;

// ---------------------------------------------------------------- the accounts

const SUPERS = [
  {
    first: "Olivia",
    last: "Owner",
    email: email("super1"),
    pass: "SuperPass2026",
  },
  {
    first: "Marcus",
    last: "Cofounder",
    email: email("super2"),
    pass: "SuperPass2027",
  },
];

type AdminStatus = "active" | "suspended" | "password reset" | "removed";
const ADMIN_LIST: { first: string; last: string; status: AdminStatus }[] = [
  { first: "Hannah", last: "Support", status: "active" },
  { first: "Diego", last: "Advisor", status: "active" },
  { first: "Fatima", last: "Reviewer", status: "suspended" },
  { first: "Kenji", last: "Coordinator", status: "password reset" },
  { first: "Grace", last: "Intern", status: "removed" },
];
const ADMINS = ADMIN_LIST.map((a, k) => ({
  ...a,
  email: email(`admin${k + 1}`),
}));
const ADMIN_PASS = "AdminPass2026";

/** Profile levels, with the readiness each must give (worked out from the scoring rules). */
const LEVELS = [
  { label: "just signed up", expected: 0, profile: {} },
  {
    label: "getting started",
    // Letters 1 of 3: 20/3 × 1/3 = 2.22 of 100 → 2%.
    expected: 2,
    profile: {
      inbdeStatus: "preparing",
      toeflStatus: "preparing",
      resumeStatus: "drafting",
      lettersCount: 1,
    },
  },
  {
    label: "halfway",
    // Board 30 + résumé 6.67 + letters 4.44 + 1 CAAPID check 2.5 = 43.61 → 44%.
    expected: 44,
    profile: {
      inbdeStatus: "done",
      toeflStatus: "scheduled",
      eceStatus: "in_progress",
      resumeStatus: "reviewed",
      sopStatus: "drafting",
      lettersCount: 2,
      caapidBoard: true,
    },
  },
  {
    label: "nearly ready",
    // 30 + TOEFL 15 + ECE 15 + 6.67 + 6.67 + 4.44 + 3 checks 7.5 = 85.28 → 85%.
    expected: 85,
    profile: {
      inbdeStatus: "done",
      toeflStatus: "done",
      toeflIbtScore: 95,
      eceStatus: "completed",
      eceGpa: 3.4,
      resumeStatus: "reviewed",
      sopStatus: "reviewed",
      lettersCount: 2,
      caapidBoard: true,
      caapidToefl: true,
      caapidCredential: true,
    },
  },
  {
    label: "ready",
    expected: 100,
    profile: {
      dentpinObtained: true,
      caapidAccountCreated: true,
      inbdeStatus: "done",
      toeflStatus: "done",
      toeflBandScore: 5,
      wesStatus: "completed",
      wesGpa: 3.6,
      resumeStatus: "reviewed",
      sopStatus: "reviewed",
      lettersCount: 3,
      caapidBoard: true,
      caapidToefl: true,
      caapidCredential: true,
      caapidDocuments: true,
    },
  },
] as const;

type Steps = {
  submitted?: boolean;
  invited?: boolean;
  interviewPrep?: boolean;
  interviewAttended?: boolean;
  decision?: "accepted" | "waitlisted" | "rejected";
};
const interviewed = { submitted: true, invited: true, interviewAttended: true };

/** Application stages: schools saved, and one entry (with its ticked steps) per application. */
const STAGES: { label: string; saved: number; apps: Steps[] }[] = [
  { label: "not applying yet", saved: 0, apps: [] },
  { label: "saved schools only", saved: 3, apps: [] },
  { label: "planning an application", saved: 1, apps: [{}] },
  { label: "applied", saved: 2, apps: [{ submitted: true }, {}] },
  {
    label: "interview invite",
    saved: 0,
    apps: [{ submitted: true, invited: true, interviewPrep: true }],
  },
  { label: "interviewed", saved: 1, apps: [interviewed, { submitted: true }] },
  {
    label: "accepted",
    saved: 2,
    apps: [{ ...interviewed, decision: "accepted" }, { submitted: true }],
  },
  {
    label: "waitlisted",
    saved: 0,
    apps: [{ ...interviewed, decision: "waitlisted" }],
  },
  {
    label: "rejected",
    saved: 1,
    apps: [{ ...interviewed, decision: "rejected" }],
  },
];

type AccountStatus =
  "active" | "suspended" | "reactivated" | "password reset" | "deleted";
const STATUS_OF: Record<number, AccountStatus> = {
  3: "suspended",
  8: "reactivated",
  11: "password reset",
  15: "deleted",
};

const NAMES = [
  ["Aarav", "Mehta"],
  ["Bianca", "Rossi"],
  ["Chen", "Wang"],
  ["Dalia", "Haddad"],
  ["Emeka", "Obi"],
  ["Freya", "Larsen"],
  ["Gabriel", "Souza"],
  ["Hana", "Kim"],
  ["Ibrahim", "Khan"],
  ["Julia", "Nowak"],
  ["Kofi", "Mensah"],
  ["Lucia", "Fernandez"],
  ["Mateo", "Ruiz"],
  ["Nadia", "Petrova"],
  ["Omar", "Farouk"],
  ["Paula", "Costa"],
  ["Quang", "Nguyen"],
  ["Rania", "Saleh"],
];

const APPLICANTS = NAMES.map(([first, last], j) => {
  const level = LEVELS[j % LEVELS.length];
  const stage = STAGES[j % STAGES.length];
  return {
    j,
    first,
    last,
    name: `${first} ${last}`,
    email: email(`a${j}`),
    level,
    stage,
    status: STATUS_OF[j] ?? ("active" as AccountStatus),
  };
});
type Applicant = (typeof APPLICANTS)[number];

const TEMP_PASS = "TempPass2026";

// ---------------------------------------------------------------- helpers

async function ok(
  res: Awaited<ReturnType<APIRequestContext["get"]>>,
  what: string,
) {
  expect(res.ok(), `${what}: ${res.status()} ${await res.text()}`).toBe(true);
}

/** Creates a super admin with the real terminal command, on the test database. */
function createSuperAdmin(s: (typeof SUPERS)[number]) {
  try {
    execSync(`npm run admin:create -- ${s.email} ${s.first} ${s.last}`, {
      cwd: path.join(__dirname, "../../../dentivara_backend"),
      env: {
        ...process.env,
        DATABASE_URL: process.env.E2E_TEST_DATABASE_URL,
        SUPER_ADMIN_PASSWORD: s.pass,
      },
      stdio: "pipe",
    });
  } catch {
    // Already created earlier in this run (a test re-run after a failure).
  }
}

/**
 * Signs in on the login page (the same one for every account); `expectAdmin` false leaves
 * checking the result to the caller.
 */
async function adminLogin(
  page: Page,
  mail: string,
  pass: string,
  expectAdmin = true,
) {
  await page.goto("/login");
  await logIn(page, mail, pass);
  if (expectAdmin) await afterSubmit(page).toHaveURL(/\/admin$/);
}

async function asSuper(page: Page, k = 0) {
  createSuperAdmin(SUPERS[k]);
  await adminLogin(page, SUPERS[k].email, SUPERS[k].pass);
}

/** The status code of a sign-in attempt, in a fresh browser (signed out). */
async function signInStatus(browser: Browser, mail: string, pass: string) {
  const ctx = await browser.newContext();
  const res = await ctx.request.post("/api/auth/login", {
    data: { email: mail, password: pass },
  });
  const status = res.status();
  await ctx.close();
  return status;
}

type ApiUser = {
  id: string;
  suspendedAt: string | null;
  profile: { email: string };
  readiness: { percent: number };
};

/** This run's applicants as the admin list shows them (all pages). */
async function listed(api: APIRequestContext, query = "", prefix = `${ID}-`) {
  const users: ApiUser[] = [];
  for (let page = 1; ; page++) {
    const res = await api.get(
      `/api/admin/users?q=${prefix}&page=${page}${query}`,
    );
    await ok(res, "admin users");
    const data = await res.json();
    users.push(...data.users);
    if (users.length >= data.total)
      return { users, total: data.total as number };
  }
}

async function applicantId(api: APIRequestContext, a: Applicant) {
  const { users } = await listed(api);
  const id = users.find((u) => u.profile.email === a.email)?.id;
  expect(id, `${a.email} in the admin list`).toBeTruthy();
  return id!;
}

async function staffList(api: APIRequestContext) {
  const res = await api.get("/api/admin/staff");
  await ok(res, "staff");
  return (await res.json()).staff as {
    id: string;
    email: string;
    role: string;
  }[];
}

/** A CSV download as rows of fields (handles quoted fields). */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const body = text.replace(/^﻿/, "");
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (quoted) {
      if (c === '"' && body[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && body[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

let slugs: string[] = [];

// ---------------------------------------------------------------- the tests

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Runs once, on desktop.");
});

test.describe("25 users, mixed roles and statuses", () => {
  // In order, one after another: the admin checks use the accounts made before them.
  test.describe.configure({ mode: "default" });

  test("super admins: 2 created with the terminal command, both sign in to admin", async ({
    page,
  }) => {
    // Runs the terminal command twice (several seconds each on a busy machine), then signs in.
    test.slow();
    for (const [k, s] of SUPERS.entries()) {
      await page.context().clearCookies();
      await asSuper(page, k);
      const nav = page
        .getByRole("navigation")
        .filter({ hasText: "Users" })
        .first();
      for (const link of ["Users", "Admins", "Activity"]) {
        await expect(nav.getByRole("link", { name: link })).toBeVisible();
      }
      // There is no separate admin login any more.
      const res = await page.request.post("/api/auth/admin/login", {
        data: { email: s.email, password: s.pass },
      });
      expect(res.status()).toBe(404);
    }
  });

  test("super admin adds 5 admins on the Admins page", async ({ page }) => {
    await asSuper(page);
    await page.goto("/admin/staff");
    await expect(
      page.getByRole("heading", { level: 1, name: "Admins" }),
    ).toBeVisible();
    const form = page.locator('section[aria-labelledby="add-admin-heading"]');
    const existing = (await staffList(page.request)).map((s) => s.email);
    for (const a of ADMINS) {
      if (existing.includes(a.email)) continue;
      await form.getByLabel("First name").fill(a.first);
      await form.getByLabel("Last name").fill(a.last);
      await form.getByLabel("Email", { exact: true }).fill(a.email);
      await form.getByLabel("Password", { exact: true }).fill(ADMIN_PASS);
      await form.getByRole("button", { name: "Add admin" }).click();
      await expect(page.getByText(a.email).first()).toBeVisible({
        timeout: 15_000,
      });
    }
    const staff = await staffList(page.request);
    const mine = staff.filter((s) => s.email.startsWith(`${ID}-`));
    expect(mine.filter((s) => s.role === "admin")).toHaveLength(5);
    expect(mine.filter((s) => s.role === "super_admin")).toHaveLength(2);
  });

  for (const a of APPLICANTS) {
    test(`applicant ${a.j + 1}: ${a.name} - ${a.level.label}, ${a.stage.label}`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await registerUser(page, a.name, a.email);
      await afterSubmit(page).toHaveURL(/\/dashboard/);
      const api = page.request;

      if (slugs.length === 0) {
        const list = await (await api.get("/api/schools")).json();
        slugs = list.schools.map((s: { slug: string }) => s.slug);
      }

      // Profile and readiness.
      const saved = await api.patch("/api/profile", { data: a.level.profile });
      await ok(saved, "save profile");
      expect((await saved.json()).readiness.percent, "readiness").toBe(
        a.level.expected,
      );

      // Saved schools and applications at their stage.
      for (let s = 0; s < a.stage.saved; s++) {
        await ok(
          await api.put(`/api/saved/${slugs[(a.j * 5 + s) % slugs.length]}`),
          "save",
        );
      }
      for (const [n, steps] of a.stage.apps.entries()) {
        const slug = slugs[(a.j * 7 + 20 + n) % slugs.length];
        await ok(await api.put(`/api/applications/${slug}`), "add application");
        if (Object.keys(steps).length) {
          await ok(
            await api.patch(`/api/applications/${slug}`, { data: steps }),
            "steps",
          );
        }
      }

      // What the applicant sees.
      await page.goto("/profile");
      await expect(
        page.getByRole("img", { name: `${a.level.expected}% ready` }).first(),
      ).toBeVisible({ timeout: 15_000 });
      await page.goto("/applications");
      if (a.stage.apps.length === 0) {
        await expect(page.getByText("No applications yet")).toBeVisible({
          timeout: 15_000,
        });
      } else {
        await expect(page.getByTestId("application-card")).toHaveCount(
          a.stage.apps.length,
          {
            timeout: 15_000,
          },
        );
        const tiles = page.getByRole("list", {
          name: "Your applications at a glance",
        });
        await expect(
          tiles.getByRole("listitem").filter({ hasText: /Applied on CAAPID/ }),
        ).toContainText(String(a.stage.apps.filter((s) => s.submitted).length));
      }
      if (a.stage.saved > 0) {
        await page.goto("/saved");
        await expect(
          page
            .getByRole("list", { name: "Your saved schools at a glance" })
            .getByRole("listitem")
            .first(),
        ).toContainText(String(a.stage.saved), { timeout: 15_000 });
      }

      // Applicants can't use the admin side.
      await page.goto("/admin");
      await expect(
        page.getByRole("heading", { name: "Admins only" }),
      ).toBeVisible({
        timeout: 15_000,
      });
      expect((await api.get("/api/admin/users")).status()).toBe(403);

      // Every third applicant signs out and back in through the pages.
      if (a.j % 3 === 0) {
        await page.goto("/dashboard");
        await logOut(page);
        await afterSubmit(page).toHaveURL(/\/login/);
        await logIn(page, a.email);
        await afterSubmit(page).toHaveURL(/\/dashboard/);
      }
    });
  }

  test("admins: see every applicant but can't change accounts, admins or the log", async ({
    page,
    browser,
  }) => {
    test.setTimeout(90_000);
    for (const admin of ADMINS.filter((x) => x.status === "active")) {
      await page.context().clearCookies();
      await adminLogin(page, admin.email, ADMIN_PASS);
      const api = page.request;

      // All 18 applicants (before any are deleted).
      const { total, users } = await listed(api);
      expect(total).toBe(APPLICANTS.length);
      for (const a of APPLICANTS) {
        const u = users.find((x) => x.profile.email === a.email);
        expect(u?.readiness.percent, `${a.email} readiness`).toBe(
          a.level.expected,
        );
      }

      // A user's page: profile and activity, no account buttons.
      const a = APPLICANTS[4];
      await page.goto(`/admin/users/${await applicantId(api, a)}`);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        a.first,
        {
          timeout: 15_000,
        },
      );
      await expect(
        page
          .getByRole("region", { name: /^Activity/ })
          .getByText(`${a.name} signed up`),
      ).toBeVisible({ timeout: 15_000 });
      await expect(page.getByRole("button", { name: "Suspend" })).toHaveCount(
        0,
      );
      await expect(
        page.getByRole("button", { name: "Delete account" }),
      ).toHaveCount(0);

      // Super-admin-only pages and actions.
      await expect(page.getByRole("link", { name: "Admins" })).toHaveCount(0);
      await expect(
        page.getByRole("link", { name: "Activity", exact: true }),
      ).toHaveCount(0);
      await page.goto("/admin/staff");
      await expect(
        page.getByText("Only super admins can add or remove admins."),
      ).toBeVisible({
        timeout: 15_000,
      });
      await page.goto("/admin/activity");
      await expect(
        page.getByText("Only super admins can see the activity log."),
      ).toBeVisible({
        timeout: 15_000,
      });
      const id = await applicantId(api, a);
      for (const [method, url] of [
        ["get", "/api/admin/staff"],
        ["get", "/api/admin/activity"],
        ["post", `/api/admin/accounts/${id}/suspend`],
        ["post", `/api/admin/accounts/${id}/password`],
        ["delete", `/api/admin/accounts/${id}`],
      ] as const) {
        const res =
          method === "get"
            ? await api.get(url)
            : method === "post"
              ? await api.post(url, { data: { password: TEMP_PASS } })
              : await api.delete(url);
        expect(res.status(), `${method} ${url}`).toBe(403);
      }
    }

    // An admin signs in on the normal login page and lands in the admin area.
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await p.goto("/login");
    await logIn(p, ADMINS[0].email, ADMIN_PASS);
    await afterSubmit(p).toHaveURL(/\/admin$/);
    await ctx.close();
  });

  test("super admin: applicant statuses - suspended, reactivated, password reset, deleted", async ({
    page,
    browser,
  }) => {
    test.setTimeout(90_000);
    await asSuper(page);
    const api = page.request;
    const by = (status: AccountStatus) =>
      APPLICANTS.find((a) => a.status === status)!;

    // Suspend from the user's page.
    const suspended = by("suspended");
    await page.goto(`/admin/users/${await applicantId(api, suspended)}`);
    page.once("dialog", (d) => void d.accept());
    await page.getByRole("button", { name: "Suspend" }).click();
    await expect(page.getByText(`${suspended.name} is suspended`)).toBeVisible({
      timeout: 15_000,
    });
    // They can't sign in; the login page says why.
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await p.goto("/login");
    await logIn(p, suspended.email);
    await expect(p.getByText(/This account has been suspended/)).toBeVisible({
      timeout: 15_000,
    });
    await ctx.close();

    // Suspended, then reactivated from the page: can sign in again.
    const back = by("reactivated");
    const backId = await applicantId(api, back);
    await ok(
      await api.post(`/api/admin/accounts/${backId}/suspend`),
      "suspend",
    );
    expect(await signInStatus(browser, back.email, password)).toBe(403);
    await page.goto(`/admin/users/${backId}`);
    await page.getByRole("button", { name: "Reactivate" }).click();
    await expect(page.getByText(`${back.name} can sign in again.`)).toBeVisible(
      {
        timeout: 15_000,
      },
    );
    expect(await signInStatus(browser, back.email, password)).toBe(200);

    // Password reset: the old one stops working.
    const reset = by("password reset");
    await ok(
      await api.post(
        `/api/admin/accounts/${await applicantId(api, reset)}/password`,
        {
          data: { password: TEMP_PASS },
        },
      ),
      "reset",
    );
    expect(await signInStatus(browser, reset.email, password)).toBe(401);
    expect(await signInStatus(browser, reset.email, TEMP_PASS)).toBe(200);

    // Deleted: gone from the list, can't sign in.
    const gone = by("deleted");
    await ok(
      await api.delete(`/api/admin/accounts/${await applicantId(api, gone)}`),
      "delete",
    );
    expect(await signInStatus(browser, gone.email, password)).toBe(401);

    expect((await listed(api)).total).toBe(APPLICANTS.length - 1);
    expect((await listed(api, "&status=suspended")).total).toBe(1);
    expect((await listed(api, "&status=active")).total).toBe(
      APPLICANTS.length - 2,
    );
  });

  test("super admin: admin statuses - suspended, password reset, removed; super admins protected", async ({
    page,
    browser,
  }) => {
    test.setTimeout(90_000);
    await asSuper(page);
    const api = page.request;
    const staff = await staffList(api);
    const idOf = (mail: string) => staff.find((s) => s.email === mail)!.id;
    const by = (status: AdminStatus) =>
      ADMINS.find((a) => a.status === status)!;

    // Suspended admin: the login page says why.
    const suspended = by("suspended");
    await ok(
      await api.post(`/api/admin/accounts/${idOf(suspended.email)}/suspend`),
      "suspend",
    );
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await adminLogin(p, suspended.email, ADMIN_PASS, false);
    await expect(p.getByText(/This account has been suspended/)).toBeVisible({
      timeout: 15_000,
    });
    await ctx.close();

    // Password reset.
    const reset = by("password reset");
    await ok(
      await api.post(`/api/admin/accounts/${idOf(reset.email)}/password`, {
        data: { password: TEMP_PASS },
      }),
      "reset",
    );
    expect(await signInStatus(browser, reset.email, ADMIN_PASS)).toBe(401);
    expect(await signInStatus(browser, reset.email, TEMP_PASS)).toBe(200);

    // Removed on the Admins page.
    const removed = by("removed");
    await page.goto("/admin/staff");
    page.once("dialog", (d) => void d.accept());
    await page
      .getByRole("button", { name: `Remove ${removed.first} ${removed.last}` })
      .click();
    await expect(page.getByText(removed.email)).toHaveCount(0, {
      timeout: 15_000,
    });
    expect(await signInStatus(browser, removed.email, ADMIN_PASS)).toBe(401);

    // Super admins can't be suspended, reset or deleted here - not each other, not yourself.
    for (const s of SUPERS) {
      const id = idOf(s.email);
      expect(
        (await api.post(`/api/admin/accounts/${id}/suspend`)).status(),
      ).toBe(403);
      expect((await api.delete(`/api/admin/accounts/${id}`)).status()).toBe(
        403,
      );
    }
    expect(await signInStatus(browser, SUPERS[1].email, SUPERS[1].pass)).toBe(
      200,
    );

    const mine = (await staffList(api)).filter((s) =>
      s.email.startsWith(`${ID}-`),
    );
    expect(mine.filter((s) => s.role === "admin")).toHaveLength(4);
  });

  test("super admin: list filters and the CSV download match every applicant", async ({
    page,
  }) => {
    await asSuper(page);
    const api = page.request;
    const remaining = APPLICANTS.filter((a) => a.status !== "deleted");

    for (const [range, [lo, hi]] of Object.entries({
      "0-24": [0, 24],
      "25-49": [25, 49],
      "50-74": [50, 74],
      "75-100": [75, 100],
    })) {
      expect((await listed(api, `&readiness=${range}`)).total, range).toBe(
        remaining.filter(
          (a) => a.level.expected >= lo && a.level.expected <= hi,
        ).length,
      );
    }
    expect((await listed(api, "&applying=yes")).total).toBe(
      remaining.filter((a) => a.stage.apps.length > 0).length,
    );

    const res = await api.get(`/api/admin/users/export?q=${ID}-`);
    await ok(res, "export");
    const [header, ...rows] = parseCsv(await res.text()).filter(
      (r) => r.length > 1,
    );
    const col = (name: string) => header.indexOf(name);
    expect(rows).toHaveLength(remaining.length);
    for (const a of remaining) {
      const row = rows.find((r) => r[col("Email")] === a.email);
      expect(row, a.email).toBeTruthy();
      expect(Number(row![col("Readiness %")]), `${a.email} readiness`).toBe(
        a.level.expected,
      );
      expect(
        Number(row![col("Schools applying to")]),
        `${a.email} applying`,
      ).toBe(a.stage.apps.length);
      expect(Number(row![col("Schools saved")]), `${a.email} saved`).toBe(
        a.stage.saved,
      );
      expect(row![col("Status")], `${a.email} status`).toBe(
        a.status === "suspended" ? "Suspended" : "Active",
      );
    }
  });

  test("super admin: the activity log has every role's actions", async ({
    page,
  }) => {
    await asSuper(page);
    const res = await page.request.get("/api/admin/activity/export");
    await ok(res, "activity export");
    const [header, ...rows] = parseCsv(await res.text()).filter(
      (r) => r.length > 1,
    );
    const action = header.findIndex((h) => /action/i.test(h));
    // This group's entries; not the later tests', even when one of these admins did them.
    const mine = rows.filter((r) => {
      const line = r.join(",");
      return line.includes(`${ID}-`) && !line.includes(SOLO);
    });
    const count = (name: string) =>
      mine.filter((r) => r[action] === name).length;

    // The deleted applicant's sign-up no longer shows who they were (see below).
    expect(count("user_registered"), "sign-ups").toBe(APPLICANTS.length - 1);
    expect(count("admin_added"), "admins added").toBe(ADMINS.length);
    expect(count("admin_removed"), "admins removed").toBe(1);
    // Applicant 4, applicant 9 (then reactivated), admin 3.
    expect(count("account_suspended"), "suspensions").toBe(3);
    expect(count("account_reactivated"), "reactivations").toBe(1);
    expect(count("password_reset"), "password resets").toBe(2);
    // GDPR right to erasure: the deleted applicant's name is gone from every entry, and their
    // email shows only on the sign-in tried with it after the account was deleted.
    const gone = APPLICANTS.find((a) => a.status === "deleted")!;
    expect(rows.filter((r) => r.join(",").includes(gone.name))).toEqual([]);
    expect(
      rows
        .filter((r) => r.join(",").includes(gone.email))
        .map((r) => r[action]),
    ).toEqual(["user_login_failed"]);
    // Every third applicant signed out through the page (the deleted one no longer shows).
    expect(count("logout"), "sign-outs").toBeGreaterThanOrEqual(
      APPLICANTS.filter((a) => a.j % 3 === 0 && a.status !== "deleted").length,
    );
    expect(count("user_login"), "applicant sign-ins").toBeGreaterThanOrEqual(6);
    // The old password after a reset, and the deleted account.
    expect(
      count("user_login_failed"),
      "failed applicant sign-ins",
    ).toBeGreaterThanOrEqual(2);
    expect(count("admin_login"), "admin sign-ins").toBeGreaterThanOrEqual(5);
    // The old password after a reset. A removed admin is no longer staff: not counted here.
    expect(
      count("admin_login_failed"),
      "failed admin sign-ins",
    ).toBeGreaterThanOrEqual(1);
    expect(count("user_viewed"), "profile views").toBeGreaterThanOrEqual(2);

    // The page: applicants only, sign-ups.
    await page.goto("/admin/activity");
    await page.getByLabel("Who").selectOption("applicants");
    await page.getByRole("button", { name: "Sign-ups", exact: true }).click();
    // Other tests sign people up at the same time, so this run's applicants may be past the
    // first page; the CSV above already checked each of them by name.
    await expect(page.getByText(/ signed up/).first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/signed in to admin/)).toHaveCount(0);
  });

  test("who can open what: signed out, applicant, suspended, admin, super admin", async ({
    browser,
  }) => {
    test.setTimeout(90_000);
    const fresh = async () => {
      const ctx = await browser.newContext();
      return { ctx, page: await ctx.newPage() };
    };

    // Signed out: sent to the right login.
    {
      const { ctx, page } = await fresh();
      await page.goto("/profile");
      await expect(page).toHaveURL(/\/login(\?next=[^&]+)?$/, {
        timeout: 15_000,
      });
      await page.goto("/admin");
      await expect(page).toHaveURL(/\/login\?next=%2Fadmin$/, {
        timeout: 15_000,
      });
      await ctx.close();
    }
    // Applicant: their pages, not admin.
    {
      const { ctx, page } = await fresh();
      await page.goto("/login");
      await logIn(page, APPLICANTS[1].email);
      await afterSubmit(page).toHaveURL(/\/dashboard/);
      await page.goto("/admin/activity");
      await expect(
        page.getByRole("heading", { name: "Admins only" }),
      ).toBeVisible({
        timeout: 15_000,
      });
      await ctx.close();
    }
    // Suspended applicant: can't sign in.
    {
      const suspended = APPLICANTS.find((a) => a.status === "suspended")!;
      const { ctx, page } = await fresh();
      await page.goto("/login");
      await logIn(page, suspended.email);
      await expect(
        page.getByText(/This account has been suspended/),
      ).toBeVisible({
        timeout: 15_000,
      });
      await expect(page).toHaveURL(/\/login/);
      await ctx.close();
    }
    // Admin: users, not Admins or Activity.
    {
      const { ctx, page } = await fresh();
      await adminLogin(page, ADMINS[1].email, ADMIN_PASS);
      await expect(
        page.getByRole("heading", { level: 2, name: /\d+ users?/ }),
      ).toBeVisible({
        timeout: 15_000,
      });
      await page.goto("/admin/staff");
      await expect(
        page.getByText("Only super admins can add or remove admins."),
      ).toBeVisible({
        timeout: 15_000,
      });
      await ctx.close();
    }
    // Super admin: everything.
    {
      const { ctx, page } = await fresh();
      await adminLogin(page, SUPERS[1].email, SUPERS[1].pass);
      await page.goto("/admin/staff");
      await expect(page.getByText(ADMINS[0].email)).toBeVisible({
        timeout: 15_000,
      });
      await page.goto("/admin/activity");
      await expect(
        page.getByRole("button", { name: "Sign-ups", exact: true }),
      ).toBeVisible({
        timeout: 15_000,
      });
      await ctx.close();
    }
  });
});

test("super admin: the Role dropdown moves a user through every role, and each role gets its own pages", async ({
  page,
  browser,
}) => {
  test.setTimeout(180_000);
  const mail = soloEmail("promoted");
  const name = "Promo Person";
  const phone = uniquePhone();

  // Someone signs up as a normal user and confirms their email.
  const ctx = await browser.newContext();
  const person = await ctx.newPage();
  await registerUser(person, name, mail, { phone });
  // A user can't open the instructor home.
  await person.goto("/instructor");
  await expect(person).toHaveURL(/\/dashboard/);

  /** Signs the person in again (a role change signs them out) and checks where they land. */
  async function signsInTo(url: RegExp) {
    await person.context().clearCookies();
    await person.goto("/login");
    await logIn(person, mail, password);
    await afterSubmit(person).toHaveURL(url);
  }
  /** Picks a role in a Role dropdown and accepts the "are you sure" question. */
  async function pick(select: Locator, role: string) {
    page.once("dialog", (d) => void d.accept());
    await select.selectOption({ label: role });
  }

  // 1. User -> Doctor instructor, on the user's page.
  await asSuper(page);
  const { users } = await listed(page.request, "", SOLO);
  const id = users.find((u) => u.profile.email === mail)?.id;
  expect(id, `${mail} in the admin list`).toBeTruthy();
  // Found by phone too: as typed at sign-up, or just its digits without "+".
  for (const q of [phone, phone.replace(/\D/g, "")]) {
    const found = await page.request.get(
      `/api/admin/users?q=${encodeURIComponent(q)}`,
    );
    await ok(found, "search by phone");
    expect(
      ((await found.json()).users as ApiUser[]).map((u) => u.profile.email),
      `search "${q}"`,
    ).toEqual([mail]);
  }
  await page.goto(`/admin/users/${id}`);
  const roleOnPage = page.getByLabel("Role", { exact: true });
  await expect(roleOnPage).toHaveValue("user");
  await pick(roleOnPage, "Doctor instructor");
  await expect(
    page.getByText(`${name} is now a doctor instructor.`),
  ).toBeVisible({ timeout: 15_000 });
  await expect(roleOnPage).toHaveValue("doctor_instructor");

  // They were signed out; next time they get the doctor instructor home, and only that.
  await signsInTo(/\/instructor$/);
  await expect(
    person.getByRole("heading", { name: "Doctor instructor home" }),
  ).toBeVisible();
  await person.goto("/dashboard");
  await expect(person).toHaveURL(/\/instructor$/);
  await person.goto("/schools");
  await expect(person).toHaveURL(/\/instructor$/);

  // 2. Doctor instructor -> General instructor, from the Users list.
  await page.goto(
    `/admin?role=doctor_instructor&q=${encodeURIComponent(mail)}`,
  );
  const roleInList = page
    .getByLabel(`Role of ${name}`)
    .filter({ visible: true });
  await expect(roleInList).toHaveValue("doctor_instructor");
  await pick(roleInList, "General instructor");
  await expect(
    page.getByText("Role saved.").filter({ visible: true }),
  ).toBeVisible({ timeout: 15_000 });
  expect(
    (await listed(page.request, "&role=general_instructor", SOLO)).users.some(
      (u) => u.profile.email === mail,
    ),
  ).toBe(true);
  await signsInTo(/\/instructor$/);
  await expect(
    person.getByRole("heading", { name: "General instructor home" }),
  ).toBeVisible();

  // 3. General instructor -> Admin: they move to the Admins page and get the admin area.
  await page.goto(`/admin/users/${id}`);
  await pick(page.getByLabel("Role", { exact: true }), "Admin");
  await expect(page.getByText(`${name} is now an admin.`)).toBeVisible({
    timeout: 15_000,
  });
  expect(
    (await staffList(page.request)).find((s) => s.email === mail)?.role,
  ).toBe("admin");
  expect(
    (await listed(page.request, "", SOLO)).users.some(
      (u) => u.profile.email === mail,
    ),
  ).toBe(false);
  // Their old user page says where they are now, not "doesn't exist".
  await page.goto(`/admin/users/${id}`);
  await expect(
    page.getByText(
      "This person is now an admin, so they are listed under Admins",
    ),
  ).toBeVisible({ timeout: 15_000 });
  await signsInTo(/\/admin$/);
  await person.goto("/instructor");
  await expect(person).toHaveURL(/\/admin$/);

  // 4. Admin -> User, from the Admins page: back to their own dashboard, data intact.
  await page.goto("/admin/staff");
  await pick(
    page
      .getByRole("listitem")
      .filter({ hasText: mail })
      .getByLabel(`Role of ${name}`),
    "User",
  );
  await expect(
    page.getByText(`${name} is now a user and is listed under Users.`),
  ).toBeVisible({ timeout: 15_000 });
  expect((await staffList(page.request)).some((s) => s.email === mail)).toBe(
    false,
  );
  await signsInTo(/\/dashboard/);

  // Every change is in the activity log, with from which role to which.
  const log = await page.request.get(
    "/api/admin/activity?actions=role_changed",
  );
  await ok(log, "activity");
  const entries = (await log.json()).entries as {
    action: string;
    targetEmail: string;
    detail: string | null;
  }[];
  expect(
    entries
      .filter((e) => e.targetEmail === mail)
      .map((e) => e.detail)
      .reverse(),
  ).toEqual([
    "from User to Doctor instructor",
    "from Doctor instructor to General instructor",
    "from General instructor to Admin",
    "from Admin to User",
  ]);
  await ctx.close();
});

test("every applicant action shows in their activity: admins see it, super admins see the admins too", async ({
  page,
  browser,
}) => {
  test.setTimeout(150_000);
  const mail = soloEmail("tracked");
  const name = "Tracked Person";
  const school = "university-of-california-los-angeles-school-of-dentistry";
  const schoolName =
    "University of California, Los Angeles School of Dentistry";

  // The applicant signs up and uses the app.
  const userCtx = await browser.newContext();
  const person = await userCtx.newPage();
  await registerUser(person, name, mail);
  const api = person.request;
  await ok(await api.put(`/api/saved/${school}`), "save");
  await ok(await api.put(`/api/applications/${school}`), "apply");
  await ok(
    await api.patch(`/api/applications/${school}`, {
      data: { submitted: true },
    }),
    "submitted",
  );
  await ok(
    await api.put("/api/interview-prep/clinical", { data: { ready: true } }),
    "prep",
  );
  await ok(
    await api.patch("/api/profile", { data: { timeZone: "ET" } }),
    "profile",
  );
  await ok(await api.delete(`/api/saved/${school}`), "unsave");

  // A super admin adds an admin, who opens the applicant's page.
  await asSuper(page);
  const admin = {
    first: "Tracking",
    last: "Admin",
    email: soloEmail("tracking-admin"),
  };
  const created = await page.request.post("/api/admin/staff", {
    data: {
      firstName: admin.first,
      lastName: admin.last,
      email: admin.email,
      password,
    },
  });
  expect([201, 409]).toContain(created.status());
  const { users } = await listed(page.request, "", SOLO);
  const id = users.find((u) => u.profile.email === mail)?.id;
  expect(id, `${mail} in the admin list`).toBeTruthy();

  const adminCtx = await browser.newContext();
  const adminPage = await adminCtx.newPage();
  await adminLogin(adminPage, admin.email, password);
  await adminPage.goto(`/admin/users/${id}`);
  const activity = adminPage.getByRole("region", { name: /Activity/ });
  for (const line of [
    "saved a school",
    "added a school to their applications",
    `${schoolName}: application submitted`,
    "Clinical and case-based questions: marked ready",
    "updated their profile",
    "time zone",
    "removed a school from their saved list",
    // The account is only made once the email is confirmed, so one line says both.
    "signed up",
  ]) {
    await expect(activity.getByText(line).first()).toBeVisible({
      timeout: 15_000,
    });
  }

  // The super admin sees that this admin viewed the applicant's profile.
  await expect
    .poll(async () => {
      const res = await page.request.get(
        `/api/admin/activity?actions=user_viewed&actor=${encodeURIComponent(
          (await staffList(page.request)).find((s) => s.email === admin.email)!
            .id,
        )}`,
      );
      const entries = (await res.json()).entries as { targetEmail: string }[];
      return entries.some((e) => e.targetEmail === mail);
    })
    .toBe(true);
  // ...and the applicant's actions in the full activity log, with their details.
  await page.goto("/admin/activity");
  await expect(
    page.getByText(`${schoolName}: application submitted`).first(),
  ).toBeVisible({ timeout: 15_000 });

  await userCtx.close();
  await adminCtx.close();
});
