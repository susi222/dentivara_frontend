import { expect, test } from "@playwright/test";
import { afterSubmit, appNav, registerUser, uniqueEmail } from "./helpers";

// Interview prep: a simple readiness checklist of the six question types (the guides and the
// practice tool are kept for the paid plan), what each school publishes about its interview
// day, and the prompt on an application once the school has invited you.

test("interview readiness is a checklist of question types", async ({
  page,
}, testInfo) => {
  await registerUser(page, "Prep Tester", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);

  await (
    await appNav(page)
  )
    .getByRole("link", { name: "Interview Prep", exact: true })
    .click();
  await expect(page).toHaveURL(/\/interview-prep$/);

  // A new user starts at 0; each type ticked is an equal share.
  const score = page.getByRole("region", { name: "Interview Prep" });
  await expect(score.getByRole("img", { name: "0% ready" })).toBeVisible();
  await expect(score.getByText("0 of 6 question types ready")).toBeVisible();
  const list = score.getByRole("group", { name: "Question types" });
  await expect(list.getByRole("checkbox")).toHaveCount(6);
  // No guidance for now: no guides, methods or practice links.
  await expect(page.getByText("Answer with:")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Practi[cs]e/ })).toHaveCount(0);
  await expect(page.getByText("How to answer")).toHaveCount(0);

  await list.getByLabel("Behavioural").check();
  await afterSubmit(
    score.getByRole("img", { name: "17% ready" }),
  ).toBeVisible();
  await list.getByLabel("Situational and ethical").check();
  await afterSubmit(
    score.getByRole("img", { name: "33% ready" }),
  ).toBeVisible();
  await expect(score.getByText("2 of 6 question types ready")).toBeVisible();
  // The page says when every tick has been saved.
  await afterSubmit(page.getByText("All changes saved")).toBeVisible();

  // Saved for the user: still ticked after a reload; unticking takes it off again.
  await page.reload();
  await afterSubmit(
    score.getByRole("img", { name: "33% ready" }),
  ).toBeVisible();
  await expect(list.getByLabel("Behavioural")).toBeChecked();
  await list.getByLabel("Behavioural").uncheck();
  await afterSubmit(
    score.getByRole("img", { name: "17% ready" }),
  ).toBeVisible();

  // Bench Test Prep has its own checklist and score.
  const bench = page.getByRole("region", { name: "Bench Test Prep" });
  await expect(bench.getByRole("img", { name: "0% ready" })).toBeVisible();
  const tasks = bench.getByRole("group", { name: "Bench test tasks" });
  await expect(tasks.getByRole("checkbox")).toHaveCount(6);
  // Both ticks reach the server (each is saved as it's made).
  let saved = 0;
  const saves = new Promise<void>((done) =>
    page.on("response", (r) => {
      if (
        r.request().method() === "PUT" &&
        r.url().includes("/api/interview-prep/") &&
        ++saved === 2
      )
        done();
    }),
  );
  await tasks.getByLabel("Posterior crown preparation").check();
  await tasks.getByLabel("Rubber dam isolation").check();
  await saves;
  // 2 of 8 parts: the required course counts as two tasks.
  await afterSubmit(
    bench.getByRole("img", { name: "25% ready" }),
  ).toBeVisible();
  await expect(
    bench.getByText("Course not done · 2 of 6 tasks practised"),
  ).toBeVisible();
  // ...without changing the interview score.
  await expect(score.getByRole("img", { name: "17% ready" })).toBeVisible();

  // The required bench test prep course: Not done, In progress (half) or Done (full).
  const course = bench.getByRole("group", {
    name: "Bench test prep course (required)",
  });
  await expect(course.getByRole("radio", { name: "Not done" })).toBeChecked();
  await course.getByText("In progress", { exact: true }).click();
  await afterSubmit(
    bench.getByRole("img", { name: "38% ready" }),
  ).toBeVisible();
  await expect(
    bench.getByText("Course in progress · 2 of 6 tasks practised"),
  ).toBeVisible();
  await page.reload();
  await afterSubmit(
    bench.getByRole("img", { name: "38% ready" }),
  ).toBeVisible();
  await expect(tasks.getByLabel("Rubber dam isolation")).toBeChecked();
  await expect(
    course.getByRole("radio", { name: "In progress" }),
  ).toBeChecked();
  await course.getByText("Done", { exact: true }).click();
  await afterSubmit(
    bench.getByRole("img", { name: "50% ready" }),
  ).toBeVisible();
  await page.reload();
  await afterSubmit(
    bench.getByRole("img", { name: "50% ready" }),
  ).toBeVisible();
  await expect(
    course.getByRole("radio", { name: "Done", exact: true }),
  ).toBeChecked();
  await course.getByText("Not done", { exact: true }).click();
  await afterSubmit(
    bench.getByRole("img", { name: "25% ready" }),
  ).toBeVisible();

  // Two lines each on Kira, Casper and written tests.
  const other = page.getByRole("region", {
    name: "Other tests some schools use",
  });
  for (const name of ["Kira", "Casper", "Written test"]) {
    await expect(
      other.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
  }
  await expect(other.getByRole("link")).toHaveCount(0);

  // The old guide and practice addresses open the checklist.
  for (const path of [
    "/interview-prep/questions",
    "/interview-prep/practice?type=behavioural",
    "/interview-prep/bench-test",
  ]) {
    await page.goto(path);
    // (A redirect keeps any query string.)
    await expect(page).toHaveURL(/\/interview-prep(\?.*)?$/);
    await expect(score).toBeVisible();
  }
});

test("a school's assessments and the invited prompt", async ({
  page,
}, testInfo) => {
  await registerUser(
    page,
    "Assessments Tester",
    uniqueEmail(testInfo.project.name),
  );
  await afterSubmit(page).toHaveURL(/\/dashboard/);

  // A school that publishes a bench test and Kira lists them, without prep guide links.
  await page.goto("/schools/indiana-university-school-of-dentistry");
  // Every school page says DentiVara is independent of the school.
  await expect(
    page.getByText(
      /not affiliated with or endorsed by Indiana University or any other dental school/,
    ),
  ).toBeVisible();
  // ...and that AI tools helped gather its information.
  await expect(page.getByText(/with the help of AI tools/)).toBeVisible();
  const assessments = page.getByRole("region", {
    name: "Interview and assessments",
  });
  await expect(
    assessments.getByText("Bench test", { exact: true }),
  ).toBeVisible();
  await expect(
    assessments.getByText("Kira assessment", { exact: true }),
  ).toBeVisible();
  await expect(assessments.getByRole("link")).toHaveCount(0);

  // "Possible" bench test, quoting the school's words; Michigan recommends the ADAT.
  await page.goto("/schools/university-of-michigan-school-of-dentistry");
  await expect(
    assessments.getByText("Possible", { exact: true }),
  ).toBeVisible();
  await expect(assessments.getByText(/MMI, July-September/)).toBeVisible();
  await expect(
    assessments.getByText("Recommended", { exact: true }),
  ).toBeVisible();
  await expect(
    assessments.getByText(/ADAT recommended, not required/),
  ).toBeVisible();

  // Once invited, the application suggests getting ready.
  await page.goto("/schools/indiana-university-school-of-dentistry");
  await page.getByRole("button", { name: "Add to Apply & Track" }).click();
  await page.goto("/applications");
  const card = page.getByTestId("application-card");
  const prompt = card.getByText("Invited? Get ready for the interview");
  await expect(card).toBeVisible();
  await expect(prompt).toHaveCount(0);
  await card.getByLabel("Interview invite received").check();
  await afterSubmit(prompt).toBeVisible();
  await afterSubmit(page.getByText("All changes saved")).toBeVisible();
  await card.getByRole("link", { name: "Interview Prep" }).click();
  await expect(page).toHaveURL(/\/interview-prep$/);
});
