import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { expect, test, type Frame, type Page } from "@playwright/test";
import { registerUser, uniqueEmail } from "./helpers";

// Paying, cancelling, upgrading and unsubscribing, end to end. The payment tests open Stripe's
// own payment page in its test sandbox (the backend's test key in .env.local) and pay with
// Stripe's test cards: no real money moves. With no webhook listener on the test backend, the
// return page asks Stripe for the result, which is the path a late webhook takes.
// They run on desktop only (one payment per test is enough); set E2E_STRIPE=0 to skip them.

const backend = path.join(__dirname, "../../../dentivara_backend");

/** Runs SQL on the test database (test values only). */
function sql(statement: string) {
  execSync("npx prisma db execute --stdin", {
    cwd: backend,
    env: { ...process.env, DATABASE_URL: process.env.E2E_TEST_DATABASE_URL },
    input: statement,
    stdio: "pipe",
  });
}
const quote = (v: string) => `'${v.replaceAll("'", "''")}'`;

const stripeOnly = (project: string) =>
  test.skip(
    project !== "desktop" || process.env.E2E_STRIPE === "0",
    "Stripe tests run once, on desktop",
  );

/** On Stripe's payment page: fills in a test card and pays. Returns Stripe's form frame. */
async function payOnStripe(page: Page, card: string) {
  await page.waitForURL(/checkout\.stripe\.com/, { timeout: 60_000 });
  // Stripe's form is in one of its frames: the one with the "Card" choice, or (when card is
  // the only way to pay, e.g. with the local-currency choice shown) the card number box.
  let form: Frame | undefined;
  await expect(async () => {
    for (const frame of page.frames()) {
      const tab = frame.getByRole("button", { name: "Card", exact: true });
      const box = frame.locator('input[name="number"]');
      if (
        (await tab.count().catch(() => 0)) > 0 ||
        (await box.count().catch(() => 0)) > 0
      ) {
        form = frame;
      }
    }
    expect(form).toBeDefined();
  }).toPass({ timeout: 45_000 });
  const number = form!.locator('input[name="number"]');
  if (!(await number.isVisible())) {
    await form!.getByRole("button", { name: "Card", exact: true }).click();
  }
  // Stripe redraws its boxes as they're filled (the country shows a ZIP box), so pick the
  // country first, then type each box and check it took.
  await form!.locator('select[name="country"]').selectOption("US");
  const type = async (name: string, value: string) => {
    const box = form!.locator(`input[name="${name}"]`);
    await expect(async () => {
      await box.clear();
      await box.pressSequentially(value, { delay: 20 });
      await expect(box).not.toHaveValue("", { timeout: 1_000 });
    }).toPass({ timeout: 20_000 });
  };
  await type("number", card);
  await type("expiry", "1234");
  await type("cvc", "123");
  await type("name", "Test Payer");
  const postal = form!.locator('input[name="postalCode"]');
  if (await postal.isVisible().catch(() => false))
    await type("postalCode", "12345");
  // Every box still filled (none wiped by a redraw).
  for (const name of ["number", "expiry", "cvc", "name"]) {
    await expect(form!.locator(`input[name="${name}"]`)).not.toHaveValue("");
  }
  // Stripe's "save my info" (Link) would ask for a phone number: leave it off.
  const link = form!.locator('input[name="linkOptIn"]');
  if (await link.isChecked().catch(() => false)) await link.uncheck();
  await form!.getByRole("button", { name: /^(Pay|Subscribe)$/ }).click();
  return form!;
}

/** Picks Monthly or Yearly on the billing switch (its radio buttons are hidden behind labels). */
async function billing(page: Page, choice: "Monthly" | "Yearly") {
  const radio = page.getByRole("radio", { name: new RegExp(`^${choice}`) });
  await page.locator("label").filter({ has: radio }).click();
  await expect(radio).toBeChecked();
}

/** A new Free applicant on My plan. */
async function freeApplicantOnPlan(page: Page, name: string, project: string) {
  const email = uniqueEmail(project);
  await registerUser(page, name, email, { plan: "free" });
  await page.goto("/plan");
  await expect(
    page.getByRole("heading", { name: "Upgrade your plan" }),
  ).toBeVisible({ timeout: 20_000 });
  return email;
}

test("pays for Monthly with a test card, then cancels it (no refund, open to its last day)", async ({
  page,
}, info) => {
  stripeOnly(info.project.name);
  test.setTimeout(240_000);
  await freeApplicantOnPlan(page, "Monthly Payer", info.project.name);

  await billing(page, "Monthly");
  await page.getByRole("button", { name: "Add Monthly plan to cart" }).click();
  const cart = page.getByRole("region", { name: /cart/i });
  // Unticked to start with (QA bug 36): renewal is the user's own choice.
  const renewBox = page.getByRole("checkbox", { name: /Renew automatically/ });
  await expect(renewBox).not.toBeChecked();
  await renewBox.check();
  await page.getByRole("button", { name: "Pay $20" }).click();

  await payOnStripe(page, "4242424242424242");
  await page.waitForURL(/\/plan/, { timeout: 90_000 });
  await expect(page.getByText(/Payment received: \$20/)).toBeVisible({
    timeout: 60_000,
  });
  await expect(page.getByText("Auto-renew is on")).toBeVisible({
    timeout: 30_000,
  });
  await expect(cart).toHaveCount(0);

  // Cancel: Monthly is never refunded; the plan stays open to its last day.
  await page.getByRole("button", { name: "Cancel my plan" }).click();
  const panel = page.getByRole("group", { name: "Cancel your Monthly plan?" });
  await expect(panel).toContainText("$0");
  await panel.getByRole("button", { name: /^Yes, cancel/ }).click();
  await expect(page.getByText("Your plan is cancelled.")).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByText(/It stays open to the end of/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Cancel my plan" }),
  ).toHaveCount(0);
});

test("pays for Yearly, sees the upgrade price, and cancels within 7 days for a full refund", async ({
  page,
}, info) => {
  stripeOnly(info.project.name);
  test.setTimeout(240_000);
  await freeApplicantOnPlan(page, "Yearly Payer", info.project.name);

  await billing(page, "Yearly");
  await page.getByRole("button", { name: "Add Yearly plan to cart" }).click();
  // Yearly doesn't renew unless ticked.
  await expect(
    page.getByRole("checkbox", { name: /Renew automatically/ }),
  ).not.toBeChecked();
  await page.getByRole("button", { name: "Pay $200" }).click();

  await payOnStripe(page, "4242424242424242");
  await page.waitForURL(/\/plan/, { timeout: 90_000 });
  await expect(page.getByText(/Payment received: \$200/)).toBeVisible({
    timeout: 60_000,
  });
  await expect(page.getByText("Auto-renew is off")).toBeVisible({
    timeout: 30_000,
  });

  // Upgrading: the unused Yearly comes off Pro's price.
  await expect(
    page
      .getByText(
        /Upgrade now for \$[\d,]+ \(\$[\d,]+ off for your Yearly plan\)/,
      )
      .first(),
  ).toBeVisible();

  // The plan box in the top-right corner shows the new plan.
  const planBox = (name: string) =>
    page
      .getByRole("link", { name: new RegExp(`^Current plan: ${name}\\.`) })
      .filter({ visible: true });
  await expect(planBox("Yearly")).toBeVisible();

  // Within 7 days: the full $200 back, and the plan ends today.
  await page.getByRole("button", { name: "Cancel my plan" }).click();
  const panel = page.getByRole("group", { name: "Cancel your Yearly plan?" });
  await expect(panel).toContainText("$200");
  await expect(panel).toContainText("Today");
  await panel.getByRole("button", { name: /^Yes, cancel/ }).click();
  await expect(page.getByText("Your plan is cancelled.")).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByText("It ended today.")).toBeVisible();
  await expect(
    page.getByText(/\$200 is on its way back to how you paid/),
  ).toBeVisible();
  // The corner box changes to Free straight away, without reloading (QA bug 8).
  await expect(planBox("Free")).toBeVisible({ timeout: 15_000 });
  await expect(planBox("Yearly")).toHaveCount(0);
});

test("a declined card shows Stripe's error and adds nothing", async ({
  page,
}, info) => {
  stripeOnly(info.project.name);
  test.setTimeout(180_000);
  await freeApplicantOnPlan(page, "Declined Payer", info.project.name);

  await billing(page, "Monthly");
  await page.getByRole("button", { name: "Add Monthly plan to cart" }).click();
  await page.getByRole("button", { name: "Pay $20" }).click();
  const form = await payOnStripe(page, "4000000000000002");
  await expect(
    form.getByText(/card (was|has been) declined/i).last(),
  ).toBeVisible({
    timeout: 30_000,
  });

  // Back on DentiVara without paying: still Free.
  await page.goto("/plan");
  await expect(
    page.getByRole("heading", { name: "Upgrade your plan" }),
  ).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/Payment received/)).toHaveCount(0);
});

test("a floating View cart button shows what's in the cart and jumps to it", async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  await freeApplicantOnPlan(page, "Cart Finder", info.project.name);
  const jump = page.getByRole("link", { name: /^View cart/ });
  await expect(jump).toHaveCount(0);

  // A service near the bottom, then a plan near the top: the button follows along.
  await page
    .getByRole("button", { name: "Add Interview prep (90 min) to cart" })
    .click();
  await page.getByRole("button", { name: "Add Pro plan to cart" }).click();
  await expect(jump).toContainText("2 items");
  await expect(jump).toContainText("$1,699");

  await jump.click();
  await expect(
    page.getByRole("heading", { name: "Your cart" }),
  ).toBeInViewport();
  if (info.project.name === "desktop") {
    // Wide screens: it stays at the top beside the plan box, in place of "Go to cart".
    await expect(jump).toBeVisible();
    await expect(page.getByRole("link", { name: /^Go to cart/ })).toBeHidden();
  } else {
    // Phones and tablets: with the cart on screen, the floating button steps aside.
    await expect(jump).toHaveCount(0);
  }
});

test("the tips box starts unticked at sign-up; the email's link unsubscribes at once and saves why", async ({
  page,
}, info) => {
  test.setTimeout(150_000);
  const email = uniqueEmail(info.project.name);

  await page.goto("/register");
  await expect(
    page.getByRole("checkbox", { name: /Send me tips and updates by email/ }),
  ).not.toBeChecked();
  await registerUser(page, "Tips Reader", email, { plan: "free", tips: true });

  // The secret every tips email links with (made when the first one is sent).
  const token = randomBytes(24).toString("base64url");
  sql(
    `UPDATE "User" SET "emailToken" = ${quote(token)} WHERE email = ${quote(email.toLowerCase())};`,
  );

  // The link works without signing in, so open it in a fresh, signed-out page.
  const context = await page.context().browser()!.newContext();
  const link = await context.newPage();
  await link.goto(`/unsubscribe?t=${token}`);
  await expect(
    link.getByRole("heading", { name: "Unsubscribe from tips and updates?" }),
  ).toBeVisible({ timeout: 20_000 });
  await link.getByRole("button", { name: "Unsubscribe" }).click();
  await expect(
    link.getByRole("heading", { name: "You're unsubscribed" }),
  ).toBeVisible();
  await link.getByRole("radio", { name: "Too many emails" }).click();
  await link.getByLabel(/Anything else/).fill("Weekly is plenty");
  await link.getByRole("button", { name: "Send" }).click();
  await expect(link.getByText(/Thank you for telling us/)).toBeVisible();

  // Opening the link again says so.
  await link.goto(`/unsubscribe?t=${token}`);
  await expect(
    link.getByRole("heading", { name: "You're already unsubscribed" }),
  ).toBeVisible({ timeout: 20_000 });
  // A made-up link is refused.
  await link.goto("/unsubscribe?t=not-a-real-token-at-all-123456");
  await expect(link.getByText(/This unsubscribe link isn't valid/)).toBeVisible(
    { timeout: 20_000 },
  );
  await context.close();

  // Their Profile shows the emails off.
  await page.goto("/profile");
  await expect(
    page.getByRole("checkbox", { name: "Send me tips and updates by email" }),
  ).not.toBeChecked({ timeout: 20_000 });
});

test("turning the tips emails off on Profile asks why", async ({
  page,
}, info) => {
  test.setTimeout(150_000);
  await registerUser(page, "Profile Reader", uniqueEmail(info.project.name), {
    tips: true,
  });
  await page.goto("/profile");
  const box = page.getByRole("checkbox", {
    name: "Send me tips and updates by email",
  });
  await expect(box).toBeChecked({ timeout: 20_000 });
  await box.click();
  await expect(box).not.toBeChecked();
  await page.getByRole("radio", { name: "I've finished applying" }).click();
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText(/Thank you for telling us/)).toBeVisible();

  // Switched on again, the question goes away.
  await box.click();
  await expect(box).toBeChecked();
  await expect(page.getByText("Would you tell us why? (optional)")).toHaveCount(
    0,
  );
});

test("the Terms and Privacy pages explain payments, refunds and unsubscribing", async ({
  page,
}) => {
  await page.goto("/terms");
  await expect(
    page.getByRole("heading", { name: "Cancelling and refunds" }),
  ).toBeVisible();
  await expect(
    page.getByText(/Booked, and you cancel more than 24 hours/),
  ).toBeVisible();
  await page.goto("/privacy");
  await expect(
    page.getByText(/unsubscribe link that works straight away/),
  ).toBeVisible();
});
