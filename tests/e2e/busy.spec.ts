import { readFileSync } from "node:fs";
import { expect, test, type Page, type Response } from "@playwright/test";
import { afterSubmit, registerUser, uniqueEmail } from "./helpers";

// When the server is busy (503), pages ask again by themselves, up to three times in all, and
// only then say so, with a way to try again (src/lib/load.ts).

const RETRYING = "The server is busy. Still loading, please wait…";
const BUSY = /The server is busy right now\. Please wait a few seconds/;

/**
 * Answers 503 to every request for `path` until `recover()`. Some pages ask for the same data
 * in two places (the profile also feeds the sidebar), so this doesn't count failures.
 */
async function busy(page: Page, path: string) {
  let down = true;
  const seen = { tries: 0, recover: () => void (down = false) };
  await page.route(path, (route) => {
    seen.tries++;
    return down
      ? route.fulfill({ status: 503, json: { error: "Busy" } })
      : route.continue();
  });
  return seen;
}

const isApi = (res: Response, glob: string) =>
  new URL(res.url()).pathname === glob.replace(/\*/g, "");

test.beforeEach(async ({ page }, testInfo) => {
  await registerUser(page, "Busy Day", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  await page.goto("/schools");
  await expect(page.getByTestId("school-card").first()).toBeVisible({
    timeout: 15_000,
  });
});

test("busy for a moment: says it is still loading, then the page fills in", async ({
  page,
}) => {
  const server = await busy(page, "**/api/schools*");
  await page.reload({ waitUntil: "commit" });
  await expect(page.getByText(RETRYING)).toBeVisible({ timeout: 15_000 });
  server.recover();
  await expect(page.getByTestId("school-card").first()).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText(RETRYING)).toBeHidden();
  await expect(page.getByText(BUSY)).toBeHidden();
});

for (const [path, api] of [
  ["/dashboard", "**/api/applications"],
  ["/schools", "**/api/schools*"],
  ["/saved", "**/api/saved"],
  ["/applications", "**/api/applications"],
  ["/interview-prep", "**/api/interview-prep"],
  ["/preparation", "**/api/profile"],
  ["/profile", "**/api/profile"],
] as const) {
  test(`still busy after three tries on ${path}: says so, and "Try again" works`, async ({
    page,
  }) => {
    const server = await busy(page, api);
    await page.goto(path);
    await expect(page.getByText(BUSY)).toBeVisible({ timeout: 20_000 });
    expect(server.tries).toBeGreaterThanOrEqual(3);

    server.recover();
    const loaded = page.waitForResponse((res) => res.ok() && isApi(res, api), {
      timeout: 15_000,
    });
    await page.getByRole("button", { name: "Try again" }).click();
    await loaded;
    await expect(page.getByText(BUSY)).toBeHidden({ timeout: 15_000 });
  });
}

test("Download my data tries again too, then says the server is busy", async ({
  page,
}) => {
  await page.goto("/profile");
  const button = page.getByRole("link", { name: "Download my data" });
  const server = await busy(page, "**/api/account/export");
  await button.click();
  await expect(page.getByText(/couldn't prepare your download/)).toBeVisible({
    timeout: 15_000,
  });
  expect(server.tries).toBe(3);

  // Busy again at first, then the file arrives without another click.
  const arrives = page.waitForEvent("download", { timeout: 15_000 });
  await button.click();
  await expect.poll(() => server.tries).toBe(4);
  server.recover();
  const file = await arrives;
  expect(file.suggestedFilename()).toMatch(/^dentivara-my-data-.+\.json$/);
  const data = JSON.parse(readFileSync(await file.path(), "utf8"));
  expect(data.account.firstName).toBe("Busy");
  await expect(page.getByText(/couldn't prepare your download/)).toBeHidden();
});
