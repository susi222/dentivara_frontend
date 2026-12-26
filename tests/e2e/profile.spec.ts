import { expect, test } from "@playwright/test";
import {
  afterSubmit,
  appNav,
  logIn,
  password,
  registerUser,
  uniqueEmail,
  uniquePhone,
} from "./helpers";

// Profile, readiness status and My applications: a new applicant fills in their profile, sees
// their preparation and their status for one school (checked against its requirements), adds
// the school to their applications and ticks off a step.

const atsu = "a-t-still-missouri-school-of-dentistry-and-oral-health";

test("a user can edit their profile and track readiness for a school", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  await registerUser(
    page,
    "Readiness Tester",
    uniqueEmail(testInfo.project.name),
  );
  await afterSubmit(page).toHaveURL(/\/dashboard/);

  // The Profile page has the personal details only, and a link to the Preparation page.
  await page.goto("/profile");
  await expect(
    (await appNav(page)).getByRole("link", { name: "Profile" }),
  ).toHaveAttribute("aria-current", "page");
  // Close the menu on small screens so it doesn't cover the form.
  await page.keyboard.press("Escape");
  // Scope lookups to the profile form: Next.js may keep the sign-up page (with its own
  // "First name" field) alive but hidden in the background.
  const details = page.getByRole("form", { name: "Your profile" });
  await expect(details.getByLabel("First name")).toHaveValue("Readiness");
  await expect(details.getByLabel("Last name")).toHaveValue("Tester");
  await expect(details.getByLabel("TOEFL status")).toHaveCount(0);
  // The phone from sign-up shows as its country code and number.
  const phone = details.getByLabel("Phone", { exact: true });
  await expect(
    details.getByRole("button", { name: "Country: India (+91). Change" }),
  ).toBeVisible();
  await expect(phone).toHaveValue(/^98\d{3} \d{5}$/);
  // A number that isn't valid for the country isn't saved: the page says why.
  await phone.fill("98765");
  await expect(
    details.getByText("India mobile numbers have 10 digits, e.g. 81234 56789."),
  ).toBeVisible();
  await expect(page.getByText("All changes saved")).toHaveCount(0);
  // A valid one saves itself.
  await phone.fill(uniquePhone().replace("+91 ", ""));
  await details.getByLabel("State of residence").selectOption("Texas");
  // Choosing a state fills in its time zone.
  await expect(details.getByLabel("Time zone")).toHaveValue("CT");
  await afterSubmit(page.getByText("All changes saved")).toBeVisible();
  await expect(
    details.getByRole("link", { name: /Exams, scores and documents/ }),
  ).toHaveAttribute("href", "/preparation");

  // A new user sees the Get started guide, with the preparation as the step to do now.
  await page.goto("/dashboard");
  const guide = page.getByRole("region", { name: /Get started/ });
  await expect(guide.getByText("0 of 4 done")).toBeVisible();
  await guide.getByRole("link", { name: "Go to My Requirements" }).click();
  await expect(page).toHaveURL(/\/preparation$/);
  await expect(
    (await appNav(page)).getByRole("link", { name: "My Requirements" }),
  ).toHaveAttribute("aria-current", "page");
  // Close the menu on small screens so it doesn't cover the form.
  await page.keyboard.press("Escape");
  const form = page.getByRole("form", { name: "My Requirements" });
  await expect(form.getByLabel("First name")).toHaveCount(0);
  const preparation = page.getByRole("complementary", {
    name: "My Requirements",
  });
  await expect(
    preparation.getByRole("img", { name: "0% ready" }),
  ).toBeVisible();

  // One-click choices and switches save themselves (no Save button).
  const choose = (group: string, option: string) =>
    form
      .getByRole("group", { name: group })
      .getByText(option, { exact: true })
      .click();
  const saved = page.getByText("All changes saved");

  // Score boxes appear once the test is taken; an invalid score is flagged and not saved.
  await expect(form.getByLabel("iBT total")).toHaveCount(0);
  await choose("TOEFL status", "Taken");
  await form.getByLabel("iBT total").fill("130");
  await afterSubmit(
    page.getByText("TOEFL iBT scores go up to 120."),
  ).toBeVisible();
  await expect(
    page.getByText("Fix the highlighted field to save"),
  ).toBeVisible();

  // Fill in the profile: iNBDE passed, TOEFL 92, WES evaluation completed, resume reviewed.
  await form.getByLabel("iBT total").fill("92");
  await afterSubmit(saved).toBeVisible();
  await choose("iNBDE", "Passed");
  // ECE and WES are tracked separately; this applicant has a WES evaluation only.
  await choose("WES status", "Completed");
  await form.getByLabel("WES U.S. GPA").fill("3.1");
  await choose("Resume / CV", "Reviewed and final");
  await form.getByRole("button", { name: "One more letter" }).click();
  // Saved automatically; the status updates straight away.
  // Board 30 + TOEFL 15 + credential 15 + resume 20/3 + one of three letters (20/9) = 69%.
  await afterSubmit(saved).toBeVisible();
  await expect(
    preparation.getByRole("img", { name: "69% ready" }),
  ).toBeVisible();
  // A card is complete once it is filled in and checked in CAAPID; each check is a quarter of
  // the CAAPID step (10 / 4 = 2.5): 68.89 + 2.5 = 71%.
  const tabs = page.getByRole("navigation", {
    name: "My Requirements sections",
  });
  await expect(
    tabs.getByRole("link", { name: "Board exams (to do)" }),
  ).toBeVisible();
  await form
    .locator("#exams")
    .getByRole("switch", {
      name: "Entered and checked in my CAAPID application",
    })
    .check({ force: true });
  await expect(
    tabs.getByRole("link", { name: "Board exams (complete)" }),
  ).toBeVisible();
  await afterSubmit(
    preparation.getByRole("img", { name: "71% ready" }),
  ).toBeVisible();
  // The next step links to its section: the DENTPIN and CAAPID account come first.
  await expect(
    preparation.getByRole("link", { name: "Go to DENTPIN and CAAPID" }),
  ).toBeVisible();
  await form
    .getByRole("switch", { name: "I have my DENTPIN" })
    .check({ force: true });
  await form
    .getByRole("switch", { name: "I've created my CAAPID account" })
    .check({ force: true });
  // + 10 = 81%, and the next step moves on to the documents.
  await afterSubmit(
    preparation.getByRole("img", { name: "81% ready" }),
  ).toBeVisible();
  await expect(
    preparation.getByRole("link", { name: "Go to Documents" }),
  ).toBeVisible();

  // Saved values survive a reload.
  await page.reload();
  await expect(form.getByLabel("iBT total")).toHaveValue("92");
  await expect(form.getByLabel("Letters received")).toHaveValue("1");
  await page.goto("/profile");
  await expect(details.getByLabel("State of residence")).toHaveValue("Texas");

  // A.T. Still accepts ECE only, so the WES evaluation doesn't count there.
  await page.goto(`/schools/${atsu}`);
  const readiness = page.getByRole("region", {
    name: "Your readiness for this school",
  });
  await expect(
    readiness.getByText("This school accepts ECE only; yours is from WES."),
  ).toBeVisible();
  // The full checklist folds away; open it to see every step's note.
  await readiness.getByRole("button", { name: "Show all 13 steps" }).click();
  await expect(
    readiness.getByText("Your iBT 92 meets this school's 90 minimum."),
  ).toBeVisible();
  // Requirements count 60 of the school's 100: accounts 6 + board 18 + TOEFL 9 + credential 0
  // (WES, not ECE) + documents (resume + 1 letter) 5.33 + 1 CAAPID check 1.5 = 39.83 → 40%.
  await expect(readiness.getByRole("img", { name: "40% ready" })).toBeVisible();

  // "How to apply": applying happens on CAAPID; add the school, then mark it as applied.
  const apply = page.getByRole("region", {
    name: "How to apply to this school",
  });
  await expect(
    apply.getByRole("link", { name: /Open CAAPID/ }),
  ).toHaveAttribute("href", /caapid/);
  await apply.getByRole("button", { name: "Add to Apply & Track" }).click();
  await apply.getByRole("button", { name: "I've applied on CAAPID" }).click();
  await expect(apply.getByText("You applied through CAAPID.")).toBeVisible();
  // Applying adds 10: 49.83 → 50%.
  await expect(readiness.getByRole("img", { name: "50% ready" })).toBeVisible();

  // The guide on the dashboard has caught up: profile, school chosen, applied.
  await page.goto("/dashboard");
  await expect(guide.getByText("3 of 4 done")).toBeVisible();

  // My applications: the applied step is ticked; tick the next one.
  await page.goto(`/schools/${atsu}`);
  await apply.getByRole("link", { name: "Track in Apply & Track" }).click();
  await expect(page).toHaveURL(/\/applications$/);
  const card = page.getByTestId("application-card");
  await expect(card).toHaveCount(1);
  await expect(
    card.getByRole("checkbox", { name: "Applied in CAAPID + fees paid" }),
  ).toBeChecked();
  await card
    .getByRole("checkbox", { name: "Interview invite received" })
    .check();
  await expect(card.getByRole("img", { name: "55% ready" })).toBeVisible();
  await card.getByLabel("Decision").selectOption({ label: "Waitlisted" });
  await page.reload();
  await expect(
    card.getByRole("checkbox", { name: "Interview invite received" }),
  ).toBeChecked();
  await expect(card.getByLabel("Decision")).toHaveValue("waitlisted");

  // Removing it empties the list.
  await card.getByRole("button", { name: /^Remove / }).click();
  await expect(page.getByText("No applications yet")).toBeVisible();
});

test("profile and applications require signing in", async ({ page }) => {
  for (const path of ["/profile", "/preparation", "/applications"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login(\?next=[^&]+)?$/);
  }
  expect((await page.request.get("/api/profile")).status()).toBe(401);
});

test("a user can download their data, delete their account and change their mind", async ({
  page,
}, testInfo) => {
  const email = uniqueEmail(testInfo.project.name);
  await registerUser(page, "Leaving User", email);
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  await page.goto("/profile");
  const yours = page.getByRole("region", { name: "Your data" });

  // "Download my data" saves a JSON file with what is stored about them.
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    yours.getByRole("link", { name: "Download my data" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^dentivara-my-data-.*\.json$/);
  const res = await page.request.get("/api/account/export");
  const data = await res.json();
  expect(data.account.email).toBe(email);
  expect(data.account).not.toHaveProperty("passwordHash");
  expect(data.account.termsAcceptedAt).toBeTruthy();

  // Something DentiVara keeps in the browser for this account (as when the user hides the
  // "Get started" guide), to check that deleting the account clears it.
  await page.evaluate((e) => {
    localStorage.setItem("dentivara:get-started-hidden", e);
    localStorage.setItem("other-site", "kept");
  }, email);

  // Deleting asks for the password; a wrong one keeps the account.
  await yours.getByRole("button", { name: "Delete my account" }).click();
  const confirm = page.getByRole("form", {
    name: "Delete your account?",
  });
  await confirm.getByLabel("Enter your password to confirm").fill("wrong2026");
  await confirm.getByRole("button", { name: "Yes, delete my account" }).click();
  await afterSubmit(confirm.getByText("Your password is wrong.")).toBeVisible();

  await confirm.getByLabel("Enter your password to confirm").fill(password);
  await confirm.getByRole("button", { name: "Yes, delete my account" }).click();
  // Closed now, deleted for good in 30 days (the date is in the URL and the message).
  await afterSubmit(page).toHaveURL(/\/login\?deleted=\d{4}-\d{2}-\d{2}$/);
  const day = new URL(page.url()).searchParams.get("deleted")!;
  const in30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  expect(
    Math.abs(new Date(`${day}T12:00:00Z`).getTime() - in30Days.getTime()),
  ).toBeLessThan(2 * 24 * 60 * 60 * 1000);
  await expect(page.getByText(/Your account is closed\./)).toBeVisible();
  await expect(page.getByText(/Log in before then to keep it/)).toBeVisible();
  // Signed out: the app is closed to them.
  expect((await page.request.get("/api/auth/me")).status()).toBe(401);
  // Nothing of DentiVara's stays in the browser; other keys are left alone.
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((k) => k.startsWith("dentivara:")),
    ),
  ).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem("other-site"))).toBe(
    "kept",
  );

  // Signing up again with the same email points them to logging in instead.
  await registerUser(page, "Leaving User", email, { confirm: false });
  await afterSubmit(
    page.getByText(
      "This email belongs to an account that is being deleted. Log in to keep it instead.",
    ),
  ).toBeVisible();

  // Logging in before the 30 days are up asks first; nothing changes until they choose.
  await page.goto("/login");
  await logIn(page, email);
  const choice = page.getByRole("alert").filter({
    hasText: "Your account is scheduled for deletion on",
  });
  await afterSubmit(choice).toBeVisible();
  expect((await page.request.get("/api/auth/me")).status()).toBe(401);

  // "Continue with deletion": still closed, back on the login page.
  await choice.getByRole("button", { name: "Continue with deletion" }).click();
  await afterSubmit(page).toHaveURL(/\/login\?deleted=\d{4}-\d{2}-\d{2}$/);
  await expect(page.getByText(/Your account is closed\./)).toBeVisible();
  expect((await page.request.get("/api/auth/me")).status()).toBe(401);

  // "Keep my account": the deletion is cancelled, with everything in it.
  await logIn(page, email);
  await afterSubmit(choice).toBeVisible();
  await choice.getByRole("button", { name: "Keep my account" }).click();
  await afterSubmit(page).toHaveURL(/\/dashboard\?restored=1$/);
  await expect(
    page.getByText(/Welcome back! Your account will no longer be deleted/),
  ).toBeVisible();
  const kept = await (await page.request.get("/api/account/export")).json();
  expect(kept.account.email).toBe(email);
});
