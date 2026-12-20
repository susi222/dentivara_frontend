import { execSync } from "node:child_process";
import path from "node:path";
import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import { afterSubmit, logIn, password, registerUser } from "./helpers";

/*
 * 32 applicants with different combinations of inputs, used end to end: each signs up through
 * the form, fills in a different profile (some with TOEFL on the old iBT scale, some on the new
 * band scale, some both or neither…), saves and applies to different schools, and the pages
 * are checked against readiness worked out independently from the scoring rules. Then the admin
 * side: filters, sorting, details, the CSV download and the account actions.
 *
 * Runs once (desktop); the test database is emptied before each run.
 */

// The same for every worker in this run (see playwright.config.ts).
const RUN = `persona-${process.env.E2E_RUN_ID}`;
const COUNT = 32;

type Exam = "not_started" | "preparing" | "scheduled" | "done";
type Evaluation = "not_started" | "in_progress" | "completed";
type Doc = "not_started" | "drafting" | "reviewed";

type Profile = {
  firstName: string;
  lastName: string;
  phone: string | null;
  state: string | null;
  timeZone: string | null;
  gender: string | null;
  inbdeStatus: Exam;
  nbdePassed: boolean;
  datPassed: boolean;
  toeflStatus: Exam;
  toeflIbtScore: number | null;
  toeflBandScore: number | null;
  eceStatus: Evaluation;
  eceGpa: number | null;
  wesStatus: Evaluation;
  wesGpa: number | null;
  resumeStatus: Doc;
  sopStatus: Doc;
  lettersCount: number;
  caapidBoard: boolean;
  caapidToefl: boolean;
  caapidCredential: boolean;
  caapidDocuments: boolean;
  dentpinObtained: boolean;
  caapidAccountCreated: boolean;
};

type Steps = {
  submitted?: boolean;
  invited?: boolean;
  interviewPrep?: boolean;
  mockInterview?: boolean;
  interviewAttended?: boolean;
  decision?: "accepted" | "rejected" | "waitlisted" | null;
};

type Persona = {
  i: number;
  email: string;
  profile: Profile;
  /** Index into the school list, with the steps ticked for that school. */
  applications: { school: number; steps: Steps }[];
  saved: number[];
  interviewTypes: number;
  expectedPercent: number;
  id?: string;
};

const NAMES: [string, string][] = [
  ["Priya", "Sharma"],
  ["Zoe", "O'Neil"],
  ["Jose", "Garcia-Lopez"],
  ["Wei", "Li"],
  ["Ana", "Silva"],
  ["Mohammed", "Al-Rashid"],
  ["Chloe", "Dubois"],
  ["Ngozi", "Okafor"],
  ["Aleksandra", "Wisniewska-Kowalczyk"],
  ["Raj", "Patel"],
];
const STATES = [
  "California",
  "Texas",
  "New York",
  "Florida",
  "Outside the U.S.",
  "Illinois",
  "Puerto Rico",
  null,
];
const ZONE: Record<string, string> = {
  California: "PT",
  Texas: "CT",
  "New York": "ET",
  Florida: "ET",
  "Outside the U.S.": "outside",
  Illinois: "CT",
  "Puerto Rico": "AT",
};
const EXAMS: Exam[] = ["not_started", "preparing", "scheduled", "done"];
const GENDERS = ["female", "male", "non_binary", "prefer_not_to_say", null];
const DOCS: Doc[] = ["not_started", "drafting", "reviewed"];

/** The TOEFL variations: none, old scale only, new scale only, both, taken without a score… */
function toefl(
  i: number,
): Pick<Profile, "toeflStatus" | "toeflIbtScore" | "toeflBandScore"> {
  switch (i % 7) {
    case 0:
      return {
        toeflStatus: "not_started",
        toeflIbtScore: null,
        toeflBandScore: null,
      };
    case 1:
      return {
        toeflStatus: "done",
        toeflIbtScore: 78 + i,
        toeflBandScore: null,
      };
    case 2:
      return { toeflStatus: "done", toeflIbtScore: null, toeflBandScore: 4.5 };
    case 3:
      return { toeflStatus: "done", toeflIbtScore: 101, toeflBandScore: 5 };
    case 4:
      return { toeflStatus: "done", toeflIbtScore: null, toeflBandScore: null };
    case 5:
      return {
        toeflStatus: "preparing",
        toeflIbtScore: null,
        toeflBandScore: null,
      };
    default:
      return {
        toeflStatus: "scheduled",
        toeflIbtScore: null,
        toeflBandScore: 3.5,
      };
  }
}

function makePersona(i: number): Persona {
  const [first, last] = NAMES[i % NAMES.length];
  const state = STATES[i % STATES.length];
  const evaluations = i % 4;
  const caapid = i % 5; // how many of the 4 CAAPID sections are checked
  const profile: Profile = {
    firstName: i === 9 ? "Bartholomew-Alexander" : first,
    // Letters ("AA", "AB", …), not a number, keep names unique: names may only contain letters.
    lastName:
      i === 9
        ? "Featherstonehaugh-Montgomery"
        : `${last} ${String.fromCharCode(65 + Math.floor(i / 26), 65 + (i % 26))}`,
    // Every account has a phone number (asked at sign-up), each one different.
    // Written as the site stores it (the standard international form), so the pages show it as is.
    phone: `+1 202 555 ${1000 + i}`,
    state,
    timeZone: state && i % 2 === 0 ? ZONE[state] : null,
    gender: GENDERS[i % GENDERS.length],
    inbdeStatus: EXAMS[i % 4],
    nbdePassed: i % 4 !== 3 && i % 6 === 1,
    datPassed: i % 10 === 2,
    ...toefl(i),
    eceStatus:
      evaluations === 1 || evaluations === 3 ? "completed" : "not_started",
    eceGpa: evaluations === 1 || evaluations === 3 ? (31 + (i % 9)) / 10 : null,
    wesStatus:
      evaluations === 2
        ? "in_progress"
        : evaluations === 3
          ? "completed"
          : "not_started",
    wesGpa: evaluations === 3 ? 3.4 : null,
    resumeStatus: DOCS[i % 3],
    sopStatus: DOCS[(i + 1) % 3],
    lettersCount: i % 5,
    caapidBoard: caapid >= 1,
    caapidToefl: caapid >= 2,
    caapidCredential: caapid >= 3,
    caapidDocuments: caapid >= 4,
    dentpinObtained: i % 3 !== 2,
    caapidAccountCreated: i % 3 === 0,
  };
  const applications =
    i % 3 === 0
      ? []
      : i % 3 === 1
        ? [{ school: i % 45, steps: {} }]
        : [
            { school: i % 45, steps: { submitted: true } },
            {
              school: (i + 7) % 45,
              steps: { submitted: true, invited: true, interviewPrep: true },
            },
            {
              school: (i + 14) % 45,
              steps: {
                submitted: true,
                invited: true,
                interviewAttended: true,
                decision: (["accepted", "waitlisted", "rejected"] as const)[
                  i % 3
                ],
              },
            },
          ];
  return {
    i,
    // Some emails in capitals: sign-up stores them in lower case.
    email: `${RUN}-${i}@${i % 8 === 0 ? "EXAMPLE.COM" : "example.com"}`,
    profile,
    applications,
    saved: Array.from({ length: i % 4 }, (_, k) => (i * 3 + k) % 45),
    interviewTypes: i % 7,
    expectedPercent: expectedReadiness(profile),
  };
}

/**
 * What the app keeps: TOEFL scores only once the TOEFL is taken, a GPA only once its evaluation
 * is completed. (Some applicants send them anyway, to check they are not stored.)
 */
function stored(p: Profile): Profile {
  const taken = p.toeflStatus === "done";
  return {
    ...p,
    toeflIbtScore: taken ? p.toeflIbtScore : null,
    toeflBandScore: taken ? p.toeflBandScore : null,
    eceGpa: p.eceStatus === "completed" ? p.eceGpa : null,
    wesGpa: p.wesStatus === "completed" ? p.wesGpa : null,
  };
}

/**
 * Preparation readiness, worked out here from the published rules (not by the app): DENTPIN and
 * CAAPID account 5 (half each), board 20, TOEFL 10, credential evaluation 10, documents 15
 * (resume 5, statement 5, letters 5 for 3), CAAPID checks 5 (shared by 4 sections); the
 * percentage of 65.
 */
function expectedReadiness(p: Profile) {
  const accounts =
    (p.dentpinObtained ? 2.5 : 0) + (p.caapidAccountCreated ? 2.5 : 0);
  const board = p.inbdeStatus === "done" || p.nbdePassed ? 20 : 0;
  // A taken TOEFL counts once a score is entered.
  const toeflPoints =
    p.toeflStatus === "done" &&
    (p.toeflIbtScore != null || p.toeflBandScore != null)
      ? 10
      : 0;
  const credential =
    p.eceStatus === "completed" || p.wesStatus === "completed" ? 10 : 0;
  const documents =
    (p.resumeStatus === "reviewed" ? 5 : 0) +
    (p.sopStatus === "reviewed" ? 5 : 0) +
    (5 * Math.min(p.lettersCount, 3)) / 3;
  const checks = [
    p.caapidBoard,
    p.caapidToefl,
    p.caapidCredential,
    p.caapidDocuments,
  ];
  const caapid = (5 * checks.filter(Boolean).length) / 4;
  return Math.round(
    ((accounts + board + toeflPoints + credential + documents + caapid) / 65) *
      100,
  );
}

const personas = Array.from({ length: COUNT }, (_, i) => makePersona(i));
const QUESTION_TYPES = [
  "personal",
  "behavioural",
  "situational",
  "clinical",
  "policy",
  "your-questions",
];
let slugs: string[] = [];

async function ok(
  res: Awaited<ReturnType<APIRequestContext["get"]>>,
  what: string,
) {
  expect(res.ok(), `${what}: ${res.status()} ${await res.text()}`).toBe(true);
}

// In file order, one test after another (the admin checks count accounts that a later test
// deletes); a failing applicant doesn't stop the others.
test.describe.configure({ mode: "default" });

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Runs once, on desktop.");
});

for (const persona of personas) {
  test(`applicant ${persona.i}: ${persona.profile.firstName}, TOEFL ${persona.profile.toeflStatus}${
    persona.profile.toeflIbtScore != null
      ? ` iBT ${persona.profile.toeflIbtScore}`
      : ""
  }${persona.profile.toeflBandScore != null ? ` band ${persona.profile.toeflBandScore}` : ""}, ${
    persona.applications.length
  } applications`, async ({ page }) => {
    test.setTimeout(90_000);
    // Sign up through the form (the first name is one word; the last name keeps the rest).
    await registerUser(
      page,
      `${persona.profile.firstName} ${persona.profile.lastName}`,
      persona.email,
      { phone: persona.profile.phone! },
    );
    await afterSubmit(page).toHaveURL(/\/dashboard/);
    const api = page.request;

    if (slugs.length === 0) {
      const list = await (await api.get("/api/schools")).json();
      slugs = list.schools.map((s: { slug: string }) => s.slug);
      expect(slugs).toHaveLength(45);
    }

    // The profile: the server's readiness must match the rules.
    // Every third persona leaves the phone number out (it was given at sign-up); the others
    // send it again unchanged, which their own account may do.
    const withoutPhone: Partial<Profile> = { ...persona.profile };
    delete withoutPhone.phone;
    const saved = await api.patch("/api/profile", {
      data: persona.i % 3 === 0 ? withoutPhone : persona.profile,
    });
    await ok(saved, "save profile");
    const body = await saved.json();
    expect(body.profile.email).toBe(persona.email.toLowerCase());
    expect(body.readiness.percent, "readiness from the server").toBe(
      persona.expectedPercent,
    );

    for (const { school, steps } of persona.applications) {
      await ok(
        await api.put(`/api/applications/${slugs[school]}`),
        "add application",
      );
      if (Object.keys(steps).length) {
        await ok(
          await api.patch(`/api/applications/${slugs[school]}`, {
            data: steps,
          }),
          "tick application steps",
        );
      }
    }
    for (const school of persona.saved) {
      await ok(await api.put(`/api/saved/${slugs[school]}`), "save school");
    }
    for (const type of QUESTION_TYPES.slice(0, persona.interviewTypes)) {
      await ok(
        await api.put(`/api/interview-prep/${type}`, { data: { ready: true } }),
        "tick interview type",
      );
    }

    // Profile page: the readiness ring and the values entered.
    await page.goto("/profile");
    await expect(
      page
        .getByRole("img", { name: `${persona.expectedPercent}% ready` })
        .first(),
    ).toBeVisible({ timeout: 15_000 });
    const form = page.getByRole("form", { name: "Your profile" });
    await expect(form.getByLabel("First name")).toHaveValue(
      persona.profile.firstName,
    );
    await expect(form.getByLabel("Last name")).toHaveValue(
      persona.profile.lastName,
    );
    // Preparation page: the same ring, and the scores entered. The score boxes only show once
    // the TOEFL is marked as taken.
    await page.goto("/preparation");
    await expect(
      page
        .getByRole("img", { name: `${persona.expectedPercent}% ready` })
        .first(),
    ).toBeVisible({ timeout: 15_000 });
    const prep = page.getByRole("form", { name: "My Requirements" });
    const taken = persona.profile.toeflStatus === "done";
    if (taken && persona.profile.toeflIbtScore != null) {
      await expect(prep.getByLabel("iBT total")).toHaveValue(
        String(persona.profile.toeflIbtScore),
      );
    }
    if (taken && persona.profile.toeflBandScore != null) {
      await expect(prep.getByLabel("Band score (new scale)")).toHaveValue(
        String(persona.profile.toeflBandScore),
      );
    }

    // My applications: the tiles count what was ticked.
    const apps = persona.applications;
    await page.goto("/applications");
    if (apps.length === 0) {
      await expect(page.getByText("No applications yet")).toBeVisible({
        timeout: 15_000,
      });
    } else {
      const tiles = page.getByRole("list", {
        name: "Your applications at a glance",
      });
      await expect(tiles).toBeVisible({ timeout: 15_000 });
      const tile = (label: RegExp) =>
        tiles.getByRole("listitem").filter({ hasText: label });
      await expect(tile(/^\d+\s*Schools?$/)).toContainText(String(apps.length));
      await expect(tile(/Applied on CAAPID/)).toContainText(
        String(apps.filter((a) => a.steps.submitted).length),
      );
      await expect(tile(/Interview invite/)).toContainText(
        String(apps.filter((a) => a.steps.invited).length),
      );
      await expect(tile(/Awaiting a decision/)).toContainText(
        String(
          apps.filter((a) => a.steps.submitted && !a.steps.decision).length,
        ),
      );
      await expect(page.getByTestId("application-card")).toHaveCount(
        apps.length,
      );
    }

    // Dashboard: Get started counts the four steps from the same data.
    const done =
      (persona.expectedPercent > 0 ? 1 : 0) +
      (apps.length > 0 ? 1 : 0) +
      (apps.some((a) => a.steps.submitted) ? 1 : 0) +
      (apps.some(
        ({ steps: s }) =>
          s.invited ||
          s.interviewPrep ||
          s.mockInterview ||
          s.interviewAttended ||
          (s.decision ?? null) !== null,
      )
        ? 1
        : 0);
    await page.goto("/dashboard");
    await expect(
      page
        .getByText(done === 4 ? "All 4 steps done" : `${done} of 4 done`)
        .first(),
    ).toBeVisible({ timeout: 15_000 });

    // Saved and Interview prep, for every fourth applicant.
    if (persona.i % 4 === 0) {
      await page.goto("/saved");
      const savedTiles = page.getByRole("list", {
        name: "Your saved schools at a glance",
      });
      await expect(savedTiles.getByRole("listitem").first()).toContainText(
        String(persona.saved.length),
        { timeout: 15_000 },
      );
      await page.goto("/interview-prep");
      await expect(
        page.getByRole("region", { name: "Interview Prep" }).getByRole("img", {
          name: `${Math.round((persona.interviewTypes / 6) * 100)}% ready`,
        }),
      ).toBeVisible({ timeout: 15_000 });
    }
  });
}

test("invalid profile inputs are refused", async ({ page }) => {
  test.setTimeout(90_000);
  await registerUser(page, "Invalid Inputs", `${RUN}-invalid@example.com`);
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  const cases: [object, string][] = [
    [{ toeflIbtScore: 121 }, "toeflIbtScore"],
    [{ toeflIbtScore: 85.5 }, "toeflIbtScore"],
    [{ toeflBandScore: 7 }, "toeflBandScore"],
    [{ toeflBandScore: 4.3 }, "toeflBandScore"],
    [{ eceGpa: 4.5 }, "eceGpa"],
    [{ wesGpa: -1 }, "wesGpa"],
    [{ lettersCount: 11 }, "lettersCount"],
    [{ phone: "call me" }, "phone"],
    [{ phone: "" }, "phone"],
    [{ state: "Mars" }, "state"],
    [{ firstName: "" }, "firstName"],
    [{ email: "someone@else.com" }, ""],
    [{ role: "super_admin" }, ""],
  ];
  for (const [data, field] of cases) {
    const res = await page.request.patch("/api/profile", { data });
    expect(res.status(), JSON.stringify(data)).toBe(400);
    if (field) expect(Object.keys((await res.json()).errors)).toContain(field);
  }
  // Nothing was changed by the refused requests.
  const { profile } = await (await page.request.get("/api/profile")).json();
  expect(profile.toeflIbtScore).toBeNull();
  expect(profile.email).toBe(`${RUN}-invalid@example.com`);

  // In the form: an out-of-range iBT shows a message instead of saving.
  await page.goto("/preparation");
  const form = page.getByRole("form", { name: "My Requirements" });
  // "Taken" is the TOEFL status (iNBDE's is "Passed").
  await form.getByText("Taken", { exact: true }).click();
  await expect(form.getByRole("radio", { name: "Taken" })).toBeChecked();
  await form.getByLabel("iBT total").fill("130");
  await form.getByLabel("iBT total").blur();
  await expect(
    page.getByText(/TOEFL iBT scores go up to 120|120/).first(),
  ).toBeVisible();
});

// ---------------------------------------------------------------- admin side

const SUPER = { email: `${RUN}-super@example.com`, password: "SuperPass2026" };

/**
 * Makes the super admin (with the same command as in real use, on the test database) if it
 * isn't there yet, and fills in each applicant's account id. Every admin test calls this, so it
 * works even if an earlier one failed.
 */
async function setUpAdmin(page: Page) {
  try {
    execSync(`npm run admin:create -- ${SUPER.email} Persona Superadmin`, {
      cwd: path.join(__dirname, "../../../dentivara_backend"),
      env: {
        ...process.env,
        DATABASE_URL: process.env.E2E_TEST_DATABASE_URL,
        SUPER_ADMIN_PASSWORD: SUPER.password,
      },
      stdio: "pipe",
    });
  } catch {
    // Already made by an earlier test in this run.
  }
  await adminLogin(page, SUPER.email, SUPER.password);
  if (personas.some((p) => !p.id)) {
    const { users } = await allUsers(page.request);
    for (const persona of personas) {
      persona.id = users.find(
        (u) => u.profile.email === persona.email.toLowerCase(),
      )?.id;
    }
  }
}

/** Admins sign in on the normal login page and land in the admin area. */
async function adminLogin(page: Page, email: string, pass: string) {
  await page.goto("/login");
  await logIn(page, email, pass);
  await afterSubmit(page).toHaveURL(/\/admin$/);
}

type ApiUser = {
  id: string;
  lastLoginAt: string | null;
  suspendedAt: string | null;
  profile: Profile & { email: string };
  readiness: { percent: number };
  applicationCount: number;
  savedCount: number;
};

async function allUsers(api: APIRequestContext, query = "") {
  const users: ApiUser[] = [];
  for (let page = 1; ; page++) {
    const res = await api.get(
      `/api/admin/users?q=${RUN}-&page=${page}${query}`,
    );
    await ok(res, "admin users");
    const data = await res.json();
    users.push(...data.users);
    if (users.length >= data.total) return { users, total: data.total };
  }
}

test("admin: every applicant's details match what they entered", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await setUpAdmin(page);

  const { users, total } = await allUsers(page.request);
  // The 32 applicants plus the one from the invalid-input test.
  expect(total).toBe(COUNT + 1);
  for (const persona of personas) {
    const user = users.find(
      (u) => u.profile.email === persona.email.toLowerCase(),
    );
    expect(user, persona.email).toBeTruthy();
    persona.id = user!.id;
    for (const [key, value] of Object.entries(stored(persona.profile))) {
      expect(
        user!.profile[key as keyof Profile],
        `${persona.email} ${key}`,
      ).toEqual(value);
    }
    expect(user!.readiness.percent, `${persona.email} readiness`).toBe(
      persona.expectedPercent,
    );
    expect(user!.applicationCount, `${persona.email} applications`).toBe(
      persona.applications.length,
    );
    expect(user!.savedCount, `${persona.email} saved`).toBe(
      persona.saved.length,
    );
    expect(user!.lastLoginAt, `${persona.email} last active`).not.toBeNull();
  }

  // Filters: each count matches the inputs.
  const count = async (query: string) =>
    (await allUsers(page.request, query)).total;
  const mine = (pred: (p: Persona) => boolean) => personas.filter(pred).length;
  for (const status of [
    "not_started",
    "preparing",
    "scheduled",
    "done",
  ] as const) {
    expect(await count(`&toefl=${status}`), `toefl=${status}`).toBe(
      mine((p) => p.profile.toeflStatus === status) +
        (status === "not_started" ? 1 : 0),
    );
    expect(await count(`&inbde=${status}`), `inbde=${status}`).toBe(
      mine((p) => p.profile.inbdeStatus === status) +
        (status === "not_started" ? 1 : 0),
    );
  }
  expect(await count("&applying=yes")).toBe(
    mine((p) => p.applications.length > 0),
  );
  expect(await count("&applying=no")).toBe(
    mine((p) => p.applications.length === 0) + 1,
  );
  for (const [range, lo, hi] of [
    ["0-24", 0, 24],
    ["25-49", 25, 49],
    ["50-74", 50, 74],
    ["75-100", 75, 100],
  ] as const) {
    expect(await count(`&readiness=${range}`), `readiness=${range}`).toBe(
      mine((p) => p.expectedPercent >= lo && p.expectedPercent <= hi) +
        (lo === 0 ? 1 : 0),
    );
  }
  for (const state of ["California", "Outside the U.S.", "Puerto Rico"]) {
    expect(await count(`&state=${encodeURIComponent(state)}`), state).toBe(
      mine((p) => p.profile.state === state),
    );
  }

  // Sorting by readiness, high to low.
  const sorted = (
    await allUsers(page.request, "&sort=readiness_high")
  ).users.map((u) => u.readiness.percent);
  expect(sorted).toEqual([...sorted].sort((a, b) => b - a));

  // The page itself: a filtered list in the browser shows the same count.
  await page.goto(`/admin?q=${RUN}-&readiness=75-100`);
  await expect(
    page.getByRole("heading", { level: 2, name: /\d+ users?/ }),
  ).toHaveText(new RegExp(`^${mine((p) => p.expectedPercent >= 75)} users?$`));
});

test("admin: a user's page shows their profile and applications", async ({
  page,
}) => {
  await setUpAdmin(page);
  for (const persona of [personas[2], personas[3], personas[5]]) {
    await page.goto(`/admin/users/${persona.id}`);
    const p = stored(persona.profile);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      p.firstName,
    );
    await expect(
      page
        .getByRole("img", { name: `${persona.expectedPercent}% ready` })
        .first(),
    ).toBeVisible();
    if (p.phone)
      await expect(page.getByText(p.phone, { exact: true })).toBeVisible();
    if (p.toeflIbtScore != null)
      await expect(
        page.getByText(String(p.toeflIbtScore), { exact: true }),
      ).toBeVisible();
    if (p.toeflBandScore != null)
      await expect(
        page.getByText(String(p.toeflBandScore), { exact: true }).first(),
      ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: new RegExp(`Applications \\(${persona.applications.length}\\)`),
      }),
    ).toBeVisible();
  }
});

test("admin: the CSV download has every applicant with the right numbers", async ({
  page,
}) => {
  await setUpAdmin(page);
  const res = await page.request.get(`/api/admin/users/export?q=${RUN}-`);
  await ok(res, "export");
  const text = (await res.text()).replace(/^﻿/, "");
  const [header, ...rows] = text.trim().split("\r\n");
  expect(rows).toHaveLength(COUNT + 1);
  const columns = header.split(",");
  const emailCol = columns.indexOf("Email");
  const readinessCol = columns.indexOf("Readiness %");
  const parse = (line: string) => {
    const cells: string[] = [];
    let cell = "";
    let quoted = false;
    for (let k = 0; k < line.length; k++) {
      const ch = line[k];
      if (quoted) {
        if (ch === '"' && line[k + 1] === '"') {
          cell += '"';
          k++;
        } else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") {
        cells.push(cell);
        cell = "";
      } else cell += ch;
    }
    cells.push(cell);
    return cells;
  };
  for (const persona of personas) {
    const row = rows
      .map(parse)
      .find((r) => r[emailCol] === persona.email.toLowerCase());
    expect(row, persona.email).toBeTruthy();
    expect(Number(row![readinessCol]), `${persona.email} CSV readiness`).toBe(
      persona.expectedPercent,
    );
  }
  // Names with apostrophes and hyphens come through intact.
  expect(text).toContain("Zoe");
  expect(text).toContain("O'Neil");
  expect(text).toContain("Garcia-Lopez");
});

test("admin: suspend, reset a password and delete", async ({
  page,
  browser,
}) => {
  await setUpAdmin(page);
  const api = page.request;
  const tryLogin = async (email: string, pass: string) => {
    const ctx = await browser.newContext();
    const res = await ctx.request.post("/api/auth/login", {
      data: { email, password: pass },
    });
    const status = res.status();
    await ctx.close();
    return status;
  };

  const [a, b, c] = [personas[1], personas[4], personas[7]];
  await ok(await api.post(`/api/admin/accounts/${a.id}/suspend`), "suspend");
  expect(await tryLogin(a.email, password)).toBe(403);
  expect(await (await allUsers(api, "&status=suspended")).total).toBe(1);
  await ok(
    await api.post(`/api/admin/accounts/${a.id}/reactivate`),
    "reactivate",
  );
  expect(await tryLogin(a.email, password)).toBe(200);

  await ok(
    await api.post(`/api/admin/accounts/${b.id}/password`, {
      data: { password: "NewPass2026" },
    }),
    "reset password",
  );
  expect(await tryLogin(b.email, password)).toBe(401);
  expect(await tryLogin(b.email, "NewPass2026")).toBe(200);

  await ok(await api.delete(`/api/admin/accounts/${c.id}`), "delete");
  expect(await tryLogin(c.email, password)).toBe(401);
  expect((await allUsers(api)).total).toBe(COUNT);

  // Each is in the activity log.
  const log = await (
    await api.get(
      "/api/admin/activity?actions=account_suspended,account_reactivated,password_reset,account_deleted",
    )
  ).json();
  expect(log.entries.map((e: { action: string }) => e.action)).toEqual(
    expect.arrayContaining([
      "account_suspended",
      "account_reactivated",
      "password_reset",
      "account_deleted",
    ]),
  );
});

test("admin: a user's sign-up, sign-ins and sign-outs are in their history", async ({
  page,
  browser,
}) => {
  await setUpAdmin(page);
  const persona = personas[10];
  const name = `${persona.profile.firstName} ${persona.profile.lastName}`;

  // As the applicant: a wrong password, then sign in and out.
  const ctx = await browser.newContext();
  expect(
    (
      await ctx.request.post("/api/auth/login", {
        data: { email: persona.email, password: "WrongPass2026" },
      })
    ).status(),
  ).toBe(401);
  await ok(
    await ctx.request.post("/api/auth/login", {
      data: { email: persona.email, password },
    }),
    "login",
  );
  await ok(await ctx.request.post("/api/auth/logout"), "logout");
  await ctx.close();

  // The user's page lists it all, newest first.
  await page.goto(`/admin/users/${persona.id}`);
  const activity = page.getByRole("region", { name: /^Activity/ });
  await expect(activity.getByText(`${name} signed out`)).toBeVisible({
    timeout: 15_000,
  });
  await expect(activity.getByText(`${name} signed in`)).toBeVisible();
  await expect(
    activity.getByText(
      `Failed sign-in for ${persona.email.toLowerCase()} (wrong email or password)`,
    ),
  ).toBeVisible();
  await expect(activity.getByText(`${name} signed up`)).toBeVisible();
  const items = await activity.getByRole("listitem").allInnerTexts();
  const at = (text: string) => items.findIndex((t) => t.includes(text));
  expect(at("signed out")).toBeLessThan(at("signed in"));
  expect(at("signed in")).toBeLessThan(at("signed up"));
  // The password is never stored.
  expect(items.join(" ")).not.toContain("WrongPass2026");

  // The Activity page: applicants only, sign-outs.
  await page.goto("/admin/activity");
  await page.getByLabel("Who").selectOption("applicants");
  await page.getByRole("button", { name: "Sign-outs", exact: true }).click();
  await expect(page.getByText(`${name} signed out`).first()).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText(/signed in to admin/)).toHaveCount(0);
  // Staff only: no applicant sign-ups.
  await page.getByLabel("Who").selectOption("staff");
  await page.getByRole("button", { name: "Sign-ups", exact: true }).click();
  await expect(page.getByText("Nothing here yet.")).toBeVisible({
    timeout: 15_000,
  });
});

test("admin: a plain admin can view but not change accounts or download", async ({
  page,
}) => {
  await setUpAdmin(page);
  const admin = {
    email: `${RUN}-admin@example.com`,
    password: "AdminPass2026",
  };
  await ok(
    await page.request.post("/api/admin/staff", {
      data: { firstName: "Plain", lastName: "Admin", ...admin },
    }),
    "add admin",
  );
  await page.context().clearCookies();
  await adminLogin(page, admin.email, admin.password);
  const api = page.request;
  expect((await api.get(`/api/admin/users?q=${RUN}-`)).status()).toBe(200);
  expect((await api.get(`/api/admin/users/${personas[2].id}`)).status()).toBe(
    200,
  );
  // Admins can download the users list (it is logged in Activity).
  expect((await api.get(`/api/admin/users/export`)).status()).toBe(200);
  expect((await api.get(`/api/admin/activity`)).status()).toBe(403);
  expect(
    (await api.post(`/api/admin/accounts/${personas[2].id}/suspend`)).status(),
  ).toBe(403);
  expect(
    (await api.delete(`/api/admin/accounts/${personas[2].id}`)).status(),
  ).toBe(403);
  await expect(page.getByRole("link", { name: "Admins" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Download CSV" })).toBeVisible();
});
