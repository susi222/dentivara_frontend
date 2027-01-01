import { expect, test } from "@playwright/test";
import {
  afterSubmit,
  confirmEmail,
  confirmInput,
  emailCode,
  logIn,
  logOut,
  password,
  passwordInput,
  registerUser,
  uniqueEmail,
  uniquePhone,
} from "./helpers";

test("unauthenticated users are redirected from protected pages to login", async ({
  page,
}) => {
  await page.goto("/dashboard");
  // The page asked for rides along, so logging in returns there.
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();

  const api = await page.request.get("/api/schools");
  expect(api.status()).toBe(401);
});

test("register, log out, log in again and log out", async ({
  page,
}, testInfo) => {
  const email = uniqueEmail(testInfo.project.name);

  // 1. A new user can register and lands on the dashboard with a success message
  // (On Free: giving a paid plan reloads the page, which would drop the one-time message.)
  await registerUser(page, "Eve Tester", email, { plan: "free" });
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  await afterSubmit(
    page.getByText("Your account has been created"),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /within reach/ }),
  ).toBeVisible();

  await expect(page.getByText("Welcome, Eve Tester")).toBeVisible();

  // The welcome message is shown once: the URL is cleaned up, so a refresh drops it
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: /within reach/ }),
  ).toBeVisible();
  await expect(page.getByText("Your account has been created")).toHaveCount(0);

  // The header shows a profile menu with the user's name and email
  const account = page.getByRole("button", {
    name: "Account menu for Eve Tester",
  });
  // Their initials, drawn in the round badge.
  await expect(account.locator("[data-initials]")).toHaveAttribute(
    "data-initials",
    "ET",
  );
  await expect(page.getByRole("menu")).toHaveCount(0);
  await account.click();
  await expect(account).toHaveAttribute("aria-expanded", "true");
  const menu = page.getByRole("menu", { name: "Account" });
  await expect(menu).toContainText("Eve Tester");
  await expect(menu).toContainText(email);
  // My plan (with the plan's name), which gets focus, the Privacy Policy and Terms, and Log
  // out (the profile link is in the main navigation).
  await expect(menu.getByRole("menuitem")).toHaveCount(4);
  await expect(
    menu.getByRole("menuitem", { name: /My plan\s*Free/ }),
  ).toBeFocused();
  await expect(
    menu.getByRole("menuitem", { name: "Privacy Policy" }),
  ).toHaveAttribute("href", "/privacy");
  await expect(
    menu.getByRole("menuitem", { name: "Terms of Service" }),
  ).toHaveAttribute("href", "/terms");
  await expect(menu.getByRole("menuitem", { name: "Log out" })).toBeVisible();
  // Escape closes it and returns focus to the avatar button
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(account).toBeFocused();
  // A click outside closes it too
  await account.click();
  // (Near the bottom of the screen: on phones the open menu covers the page heading.)
  const viewport = page.viewportSize()!;
  await page.mouse.click(8, viewport.height - 8);
  await expect(menu).toHaveCount(0);

  // 10. The user can log out
  await logOut(page);
  await afterSubmit(page).toHaveURL(/\/login\?loggedOut=1/);
  await expect(page.getByText("You have been logged out.")).toBeVisible();

  // 2 + 4. An existing user can log in and is redirected to the dashboard
  await logIn(page, email);
  await afterSubmit(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: /within reach/ }),
  ).toBeVisible();

  // 5. After logging out, the dashboard is protected again
  await logOut(page);
  await afterSubmit(page).toHaveURL(/\/login/);
  await page.goto("/dashboard");
  await afterSubmit(page).toHaveURL(/\/login\?next=%2Fdashboard$/);

  // From the login page the user can go back to the home page
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "advanced-standing dental programs",
  );
});

test("sign-up page links back to the top of the home page", async ({
  page,
}) => {
  await page.goto("/register");
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL(/\/$/);
  // Regression: with smooth scrolling, page changes used to open the home page at the bottom.
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("invalid credentials and duplicate emails are rejected", async ({
  page,
}, testInfo) => {
  const email = uniqueEmail(testInfo.project.name);
  await registerUser(page, "Duplicate Check", email);
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  await logOut(page);
  await afterSubmit(page).toHaveURL(/\/login/);

  // 3. Invalid login credentials are handled
  await logIn(page, email, "wrong-password1");
  await afterSubmit(page.getByText("Invalid email or password.")).toBeVisible();
  await afterSubmit(page).toHaveURL(/\/login/);

  // Duplicate registration with the same email is prevented (checked by the server)
  await registerUser(page, "Duplicate Check", email, { confirm: false });
  await afterSubmit(
    page.getByText("An account with this email already exists."),
  ).toBeVisible();
  await expect(
    page.getByRole("alert").filter({ hasText: "An account already exists" }),
  ).toHaveText("An account already exists with this email. Log in instead.");
  // What the user typed is kept after the server error
  await expect(page.getByLabel("First name")).toHaveValue("Duplicate");
  await expect(page.getByLabel("Last name")).toHaveValue("Check");
  await expect(passwordInput(page)).toHaveValue(password);
});

test("a phone number can belong to one account only", async ({
  page,
}, testInfo) => {
  const phone = uniquePhone();
  await registerUser(page, "Phone Owner", uniqueEmail(testInfo.project.name), {
    phone,
  });
  await logOut(page);
  await afterSubmit(page).toHaveURL(/\/login/);

  // Another email with the same number, written differently: refused, with a clear alert.
  await registerUser(page, "Phone Copier", uniqueEmail(testInfo.project.name), {
    phone: phone.replaceAll(" ", "-"),
    confirm: false,
  });
  await afterSubmit(
    page.getByRole("alert").filter({ hasText: "An account already exists" }),
  ).toHaveText(
    "An account already exists with this phone number. Log in instead, or use a different phone number.",
  );
  await expect(
    page.getByText(
      "An account with this phone number already exists. Log in instead, or use a different number.",
    ),
  ).toBeVisible();
  await expect(page.getByLabel("Phone number")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  // What they typed is still there: the country and the number.
  await expect(
    page.getByRole("button", { name: /^Country: India/ }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/register$/);
  await page.getByRole("link", { name: "Log in instead" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("sign-up: the Country button and number box check the number for that country", async ({
  page,
}) => {
  await page.goto("/register");
  const countryButton = page.getByRole("button", { name: /^Country:/ });
  const phone = page.getByLabel("Phone number");
  await expect(phone).toHaveAttribute("type", "tel");
  // No country is chosen for them.
  await expect(countryButton).toHaveAccessibleName(
    "Country: choose your country",
  );
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Choose your country.")).toBeVisible();
  await expect(countryButton).toHaveAttribute("aria-invalid", "true");

  // The list opens with a search box: typing "ind" finds India; Enter picks the first match.
  await countryButton.click();
  const search = page.getByRole("combobox", { name: "Search country" });
  await expect(search).toBeFocused();
  await search.fill("ind");
  await expect(page.getByRole("option").first()).toHaveText(/India\s*\+91/);
  await search.press("Enter");
  await expect(countryButton).toHaveAccessibleName(
    "Country: India (+91). Change",
  );
  await expect(phone).toBeFocused();
  await expect(page.getByText("Choose your country.")).toHaveCount(0);
  await expect(phone).toHaveAttribute("placeholder", "81234 56789");

  // The number is formatted as it is typed, and checked for India: 10 digits, a mobile.
  await phone.pressSequentially("98765");
  await expect(phone).toHaveValue("98765");
  await page.getByLabel("Email", { exact: true }).click();
  await expect(
    page.getByText("India mobile numbers have 10 digits, e.g. 81234 56789."),
  ).toBeVisible();
  await phone.click();
  await phone.press("End");
  await phone.pressSequentially("43210");
  await expect(phone).toHaveValue("98765 43210");
  await expect(
    page.getByText(/mobile numbers have|Enter a mobile/),
  ).toHaveCount(0);
  await expect(phone).not.toHaveAttribute("aria-invalid", "true");
  await phone.fill("12345 67890");
  await expect(
    page.getByText(
      "Enter a mobile number. That one looks like a landline or service number.",
    ),
  ).toBeVisible();

  // Searching by code works too, and changing the country re-formats and re-checks the number.
  await phone.fill("2025550123");
  await countryButton.click();
  await search.fill("+1");
  await page.getByRole("option", { name: /United States/ }).click();
  await expect(countryButton).toHaveAccessibleName(
    "Country: United States (+1). Change",
  );
  await expect(phone).toHaveValue("202 555 0123");
  await expect(
    page.getByText(/valid United States|mobile numbers have/),
  ).toHaveCount(0);

  // Pasting a number with its + code picks the country by itself.
  await phone.fill("+44 7400 123456");
  await expect(countryButton).toHaveAccessibleName(
    "Country: United Kingdom (+44). Change",
  );
  await expect(phone).toHaveValue("7400 123456");

  // Escape closes the list and goes back to the button.
  await countryButton.click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(countryButton).toBeFocused();
});

test("no account is made until the emailed code is entered", async ({
  page,
}, testInfo) => {
  const email = uniqueEmail(testInfo.project.name);
  await registerUser(page, "Code Checker", email, { confirm: false });
  await afterSubmit(page).toHaveURL(/\/verify-email$/);
  await expect(
    page.getByRole("heading", { name: "Confirm your email" }),
  ).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();

  // No account exists yet: nobody is signed in, and the app's pages lead back to the code.
  for (const path of ["/dashboard", "/profile"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/verify-email$/);
  }
  expect((await page.request.get("/api/auth/me")).status()).toBe(401);
  expect((await page.request.get("/api/schools")).status()).toBe(401);
  // Logging in with the new email and password also leads back to the code.
  await page.goto("/login");
  await logIn(page, email);
  await afterSubmit(page).toHaveURL(/\/verify-email$/);
  await expect(page.getByText(email)).toBeVisible();

  // A wrong code is refused: it's checked as soon as all six digits are in, no button press.
  await page
    .getByLabel("6-digit code")
    .fill(emailCode() === "111111" ? "222222" : "111111");
  await afterSubmit(
    page.getByText("That code is wrong or has expired."),
  ).toBeVisible();

  // The right one opens the dashboard; the page isn't needed after that.
  await page.getByLabel("6-digit code").fill(emailCode());
  await afterSubmit(page).toHaveURL(/\/dashboard/);
  await afterSubmit(
    page.getByText("Your account has been created"),
  ).toBeVisible();
  await page.goto("/verify-email");
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("a mistyped email can be fixed by signing up again with the same phone", async ({
  page,
}, testInfo) => {
  const phone = uniquePhone();
  await registerUser(page, "Typo Person", uniqueEmail(testInfo.project.name), {
    phone,
    confirm: false,
  });
  await afterSubmit(page).toHaveURL(/\/verify-email$/);
  await page
    .getByRole("button", { name: "Wrong email? Sign up again" })
    .click();
  await afterSubmit(page).toHaveURL(/\/register$/);
  // The first account was never confirmed, so the number is free again.
  await registerUser(page, "Typo Person", uniqueEmail(testInfo.project.name), {
    phone,
    confirm: false,
  });
  await confirmEmail(page);
});

test("sign-up validates fields in real time and on submit", async ({
  page,
}) => {
  await page.goto("/register");

  // Errors appear while typing, before submitting
  await page.getByLabel("Email", { exact: true }).fill("not-an-email");
  await expect(
    page.getByText("Enter a valid email address, like name@example.com."),
  ).toBeVisible();
  await page.getByLabel("Email", { exact: true }).fill("valid@example.com");
  await expect(
    page.getByText("Enter a valid email address, like name@example.com."),
  ).toBeHidden();

  await passwordInput(page).fill(password);
  await confirmInput(page).fill("dental2027");
  await expect(page.getByText("Passwords do not match.")).toBeVisible();
  await confirmInput(page).fill(password);
  await expect(page.getByText("Passwords do not match.")).toBeHidden();

  // Submitting with a missing field shows the error and stays on the page
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("First name is required.")).toBeVisible();
  await afterSubmit(page).toHaveURL(/\/register$/);
});

test("sign-up shows every missing-field error on submit", async ({ page }) => {
  await page.goto("/register");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("First name is required.")).toBeVisible();
  await expect(page.getByText("Last name is required.")).toBeVisible();
  await expect(page.getByText("Email is required.")).toBeVisible();
  // Password rules are shown as an unmet checklist instead of error text
  await expect(
    page.locator("#password-rules li[data-state='unmet']"),
  ).toHaveCount(3);
  await expect(page.getByText("Please confirm your password.")).toBeVisible();
  await expect(
    page.getByText(
      "Please agree to the Terms of Service and Privacy Policy to create an account.",
    ),
  ).toBeVisible();
});

test("password checklist updates as the user types", async ({ page }) => {
  await page.goto("/register");
  const rules = page.locator("#password-rules li");

  // The checklist opens once the password box is used.
  await passwordInput(page).fill("dental");
  await expect(rules).toHaveCount(3);
  await expect(rules.filter({ hasText: "Contains a letter" })).toHaveAttribute(
    "data-state",
    "met",
  );
  await expect(
    rules.filter({ hasText: "At least 8 characters" }),
  ).toHaveAttribute("data-state", "unmet");

  await passwordInput(page).fill("dental2026");
  await expect(
    page.locator("#password-rules li[data-state='met']"),
  ).toHaveCount(3);
});

test("password fields can be shown and hidden", async ({ page }) => {
  await page.goto("/register");
  await passwordInput(page).fill(password);
  await expect(passwordInput(page)).toHaveAttribute("type", "password");

  await page.getByRole("button", { name: "Show password" }).click();
  await expect(passwordInput(page)).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  await expect(passwordInput(page)).toHaveAttribute("type", "password");

  await page.getByRole("button", { name: "Show confirm password" }).click();
  await expect(confirmInput(page)).toHaveAttribute("type", "text");
});

test("landing page header links to log in and sign up", async ({ page }) => {
  await page.goto("/");
  const mobileMenu = page.getByRole("button", { name: "Open menu" });
  const isMobile = await mobileMenu.isVisible();
  const nav = page.getByRole("navigation", {
    name: isMobile ? "Mobile" : "Primary",
  });

  if (isMobile) await mobileMenu.click();
  await nav.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/register$/);

  await page.goto("/");
  if (isMobile) await mobileMenu.click();
  await nav.getByRole("link", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("signed-in users who reopen the site go straight to the dashboard", async ({
  page,
  context,
}, testInfo) => {
  await registerUser(
    page,
    "Return Visitor",
    uniqueEmail(testInfo.project.name),
  );
  await afterSubmit(page).toHaveURL(/\/dashboard/);

  // A new tab with the same cookies is like closing the browser and opening the site again.
  const reopened = await context.newPage();
  await reopened.goto("/");
  await expect(reopened).toHaveURL(/\/dashboard$/);
  await expect(
    reopened.getByRole("heading", { name: /within reach/ }),
  ).toBeVisible();

  // After logging out, the landing page is shown again.
  await logOut(reopened);
  await afterSubmit(reopened).toHaveURL(/\/login\?loggedOut=1/);
  await reopened.goto("/");
  await expect(reopened).toHaveURL(/\/$/);
  await expect(reopened.getByRole("heading", { level: 1 })).toContainText(
    "advanced-standing dental programs",
  );
});

test("signed-in users opening login or sign-up go to the dashboard", async ({
  page,
}, testInfo) => {
  await registerUser(page, "Guest Pages", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);

  for (const path of ["/login", "/register"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      page.getByRole("heading", { name: /within reach/ }),
    ).toBeVisible();
  }
});

test("logging out while the page is still loading shows the logged-out page", async ({
  page,
}, testInfo) => {
  await registerUser(page, "Quick Leaver", uniqueEmail(testInfo.project.name));
  await afterSubmit(page).toHaveURL(/\/dashboard/);

  // The schools arrive only after the session has ended, so that request gets a 401.
  let loggedOut = () => {};
  const ended = new Promise<void>((resolve) => (loggedOut = resolve));
  await page.route("**/api/schools*", async (route) => {
    await ended;
    await route.continue();
  });
  // The logged-out page is slow to open, so the 401 is handled first.
  await page.route("**/api/auth/logout", async (route) => {
    const response = await route.fetch();
    loggedOut();
    await new Promise((resolve) => setTimeout(resolve, 1_500));
    await route.fulfill({ response });
  });
  await page.reload();
  await logOut(page);
  await afterSubmit(page).toHaveURL(/\/login\?loggedOut=1/);
});

test("a stale session cookie does not cause a redirect loop", async ({
  page,
  context,
  baseURL,
}) => {
  // A cookie for a session that no longer exists (e.g. deleted or expired).
  await context.addCookies([
    { name: "dentivara_session", value: "stale-token", url: baseURL! },
  ]);

  // The stale cookie is detected and cleared, so the landing page shows normally.
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "advanced-standing dental programs",
  );
  const cookies = await context.cookies();
  expect(cookies.some((c) => c.name === "dentivara_session")).toBe(false);

  // Login still works normally afterwards.
  await page.goto("/login");
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
});

test("login and sign-up pages render without console errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    // Vercel Analytics' script exists only on Vercel, not in this local build.
    if (
      message.type() === "error" &&
      !/\/_vercel\//.test(message.location().url + message.text())
    ) {
      errors.push(message.text());
    }
  });
  page.on("pageerror", (error) => errors.push(error.message));

  for (const path of ["/login", "/register"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  expect(errors).toEqual([]);
});
