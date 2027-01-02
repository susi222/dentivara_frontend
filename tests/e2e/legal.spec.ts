import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import {
  afterSubmit,
  registerUser,
  setTermsVersion,
  uniqueEmail,
} from "./helpers";

// Privacy Policy and Terms of Service: open to everyone, linked from sign-up, the login
// pages, the home footer and the Profile page.

for (const [path, title, other] of [
  ["/privacy", "Privacy Policy", "Terms of Service"],
  ["/terms", "Terms of Service", "Privacy Policy"],
] as const) {
  test(`${title} is open to signed-out visitors and readable`, async ({
    page,
  }) => {
    await page.goto(path);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(
      page.getByRole("heading", { level: 1, name: title }),
    ).toBeVisible();
    await expect(page.getByText(/^Last updated:/)).toBeVisible();
    await expect(
      // The "See also" link at the end (the Terms intro links to the policy too).
      page.getByRole("main").getByRole("link", { name: other }).last(),
    ).toBeVisible();

    // Key points first, then a numbered contents list whose links jump to each section.
    await expect(
      page.getByRole("region", { name: "Key points" }).getByRole("listitem"),
    ).toHaveCount(5);
    const contents = page.getByRole("navigation", { name: "Contents" });
    expect(await contents.getByRole("link").count()).toBeGreaterThan(12);
    await contents.getByRole("link").nth(2).click();
    await expect(page).toHaveURL(/#[a-z-]+$/);
    const target = new URL(page.url()).hash;
    await expect(page.locator(target)).toBeInViewport();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const blocking = violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    );
    expect(blocking.map((v) => v.id)).toEqual([]);
  });
}

test("the About page says who runs DentiVara and is linked from the footer", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "About us" })
    .click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "About us" }),
  ).toBeVisible();
  for (const heading of [
    "Who runs DentiVara",
    "What DentiVara does",
    "Contact us",
  ]) {
    await expect(
      page.getByRole("heading", { level: 2, name: new RegExp(`${heading}$`) }),
    ).toBeVisible();
  }
  await expect(page.getByText("Postal address:")).toBeVisible();

  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    violations
      .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
      .map((v) => v.id),
  ).toEqual([]);
});

test("the refund policy is open to everyone, linked from the footer, and readable", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Refund policy" })
    .click();
  await expect(page).toHaveURL(/\/refunds$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Refund policy" }),
  ).toBeVisible();
  for (const heading of [
    "Plans",
    "Upgrades",
    "Single services",
    "How the money comes back",
  ]) {
    await expect(
      page.getByRole("heading", { level: 2, name: new RegExp(`${heading}$`) }),
    ).toBeVisible();
  }
  await expect(
    page.getByRole("region", { name: "Refunds for plans" }),
  ).toBeVisible();

  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    violations
      .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
      .map((v) => v.id),
  ).toEqual([]);
});

test("the privacy policy describes the app's real data features", async ({
  page,
}) => {
  await page.goto("/privacy");
  const main = page.getByRole("main");
  await expect(main.getByText("dentivara_session")).toBeVisible();
  await expect(main.getByText("Download my data").first()).toBeVisible();
  await expect(main.getByText("Delete my account").first()).toBeVisible();
});

test("sign-up, login and the home footer link to both pages", async ({
  page,
}) => {
  await page.goto("/register");
  const consent = page
    .locator("label")
    .filter({ has: page.locator("#acceptTerms") });
  await expect(
    consent.getByRole("link", { name: "Terms of Service" }),
  ).toHaveAttribute("href", "/terms");
  await expect(
    consent.getByRole("link", { name: "Privacy Policy" }),
  ).toHaveAttribute("href", "/privacy");
  await expect(
    consent.getByRole("link", { name: "Terms of Service" }),
  ).toHaveAttribute("target", "_blank");

  await page.goto("/login");
  await page.getByRole("link", { name: "Privacy Policy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);

  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await footer.getByRole("link", { name: "Terms of Service" }).click();
  await expect(page).toHaveURL(/\/terms$/);
});

test("signed-in users can read the policy and reach it from Profile", async ({
  page,
}, testInfo) => {
  await registerUser(page, "Legal Reader", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);

  await page.goto("/profile");
  await page
    .getByRole("region", { name: "Your data" })
    .getByRole("link", { name: "Privacy Policy" })
    .click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Privacy Policy" }),
  ).toBeVisible();
});

// Terms versions: each account stores the version it agreed to. After an important change,
// applicants on an older version (or none) must agree again before using the app.
const updatedTerms = (page: Page) =>
  page.getByRole("dialog", { name: "We've updated our terms" });

test("a new sign-up is on the current terms and is not asked again", async ({
  page,
}, testInfo) => {
  await registerUser(page, "Current Terms", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await expect(updatedTerms(page)).toBeHidden();
});

test("a student on an older version must agree to the updated terms", async ({
  page,
}, testInfo) => {
  const email = uniqueEmail(testInfo.project.name);
  await registerUser(page, "Older Terms", email);
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  setTermsVersion(email, "2020-01-01");
  await page.reload();

  const notice = updatedTerms(page);
  await expect(notice).toBeVisible();
  await expect(notice.getByText("What's changed")).toBeVisible();
  await expect(
    notice.getByRole("link", { name: "Read the Terms of Service" }),
  ).toHaveAttribute("target", "_blank");

  // It can't be dismissed: Escape leaves it open, and agreeing needs the box ticked.
  await page.keyboard.press("Escape");
  await expect(notice).toBeVisible();
  await notice.getByRole("button", { name: "Agree and continue" }).click();
  await expect(notice.getByRole("alert")).toHaveText(
    "Please tick the box to agree to the updated terms.",
  );

  await notice
    .getByRole("checkbox", { name: /I agree to the updated DentiVara Terms/ })
    .check();
  await notice.getByRole("button", { name: "Agree and continue" }).click();
  await expect(notice).toBeHidden();

  // Saved: other pages and a reload don't ask again.
  await page.goto("/applications");
  await expect(
    page.getByRole("heading", { name: "Apply & Track" }),
  ).toBeVisible();
  await expect(updatedTerms(page)).toBeHidden();
});

test("on Profile the notice lets a student who hasn't agreed download or delete", async ({
  page,
}, testInfo) => {
  const email = uniqueEmail(testInfo.project.name);
  await registerUser(page, "No Terms", email);
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  setTermsVersion(email, null);

  await page.goto("/profile");
  await expect(updatedTerms(page)).toBeHidden();
  const reminder = page.getByRole("status").filter({
    hasText: "You haven't agreed to our updated terms yet.",
  });
  await expect(reminder).toBeVisible();
  // Nothing covers the data controls.
  await page
    .getByRole("link", { name: "Download my data" })
    .click({ trial: true });

  await reminder.getByRole("button", { name: "Review and agree" }).click();
  await expect(updatedTerms(page)).toBeVisible();
  await updatedTerms(page).getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login/);
});
