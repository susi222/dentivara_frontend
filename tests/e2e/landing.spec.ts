import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("has no horizontal overflow", async ({ page }) => {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("has no serious or critical accessibility violations", async ({
  page,
}) => {
  // Entrance animations are transient and skew contrast sampling; audit the settled state.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const blocking = violations.filter((v) =>
    ["serious", "critical"].includes(v.impact ?? ""),
  );
  expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([]);
});

test("skip link is the first focusable element", async ({ page }) => {
  const skip = page.getByRole("link", { name: "Skip to main content" });
  // A Tab pressed while the page is still starting up can be lost: start again from the top
  // of the page until it lands.
  await expect(async () => {
    await page.evaluate(() =>
      (document.activeElement as HTMLElement | null)?.blur(),
    );
    await page.keyboard.press("Tab");
    await expect(skip).toBeFocused({ timeout: 1_000 });
  }).toPass({ timeout: 10_000 });
  await expect(skip).toBeVisible();
});

test("navigation reaches the FAQ and FAQ expands by keyboard", async ({
  page,
}) => {
  const mobile = (page.viewportSize()?.width ?? 1280) < 768;
  if (mobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("navigation", { name: "Mobile" })
      .getByText("FAQ")
      .click();
  } else {
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByText("FAQ")
      .click();
  }
  await expect(page.locator("#faq")).toBeInViewport();

  const first = page.locator("#faq summary").first();
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#faq details").first()).toHaveAttribute(
    "open",
    "",
  );
});

test("footer disclaimer is visible", async ({ page }) => {
  await expect(page.locator("#disclaimer")).toContainText(
    "Not affiliated with ADEA",
  );
});

test("security headers are present", async ({ request }) => {
  const res = await request.get("/");
  expect(res.headers()["x-frame-options"]).toBe("DENY");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
});

test("the browser tab and home screen icons are DentiVara's own", async ({
  page,
  request,
}) => {
  const icons = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((links) => links.map((l) => l.getAttribute("href")));
  expect(icons.some((href) => href?.startsWith("/icon.svg"))).toBe(true);
  expect(icons.some((href) => href?.startsWith("/apple-icon.png"))).toBe(true);
  const svg = await (await request.get("/icon.svg")).text();
  expect(svg).toContain("DentiVara logo");
  expect((await request.get("/favicon.ico")).ok()).toBe(true);
  // The Next.js starter template's images are gone.
  for (const file of ["next.svg", "vercel.svg", "file.svg", "globe.svg"])
    expect((await request.get(`/${file}`)).status()).toBe(404);
});
