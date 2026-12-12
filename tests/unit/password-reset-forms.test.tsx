import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

const SENT =
  "If an account exists for that email, we've sent it a 6-digit code. It expires in 10 minutes.";

function respond(status: number, body?: unknown) {
  return Promise.resolve(
    body === undefined
      ? new Response(null, { status })
      : new Response(JSON.stringify(body), {
          status,
          headers: { "Content-Type": "application/json" },
        }),
  );
}

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset();
  push.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const input = (label: string) =>
  screen.getByLabelText(label, { selector: "input" });

/** Fills in the email step and waits for the code step. */
async function reachCodeStep() {
  fetchMock.mockReturnValueOnce(respond(200, { message: SENT }));
  render(<ForgotPasswordForm />);
  await userEvent.type(input("Email"), "priya@example.com");
  await userEvent.click(screen.getByRole("button", { name: /Send code/ }));
  await screen.findByText("Check your email");
}

describe("ForgotPasswordForm", () => {
  it("asks for an email before sending", async () => {
    render(<ForgotPasswordForm />);
    await userEvent.click(screen.getByRole("button", { name: /Send code/ }));
    expect(screen.getByText("Email is required.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends a code, then shows the code step with the same message for every email", async () => {
    await reachCodeStep();
    expect(screen.getByText(SENT)).toBeInTheDocument();
    expect(screen.getByText("priya@example.com")).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/auth/forgot-password");
    expect(JSON.parse(init.body)).toEqual({ email: "priya@example.com" });
    // Phones offer the emailed code and show the number pad.
    expect(input("6-digit code")).toHaveAttribute(
      "autocomplete",
      "one-time-code",
    );
    expect(input("6-digit code")).toHaveAttribute("inputmode", "numeric");
  });

  it("checks the code and passwords, saves, and goes to the login page", async () => {
    await reachCodeStep();
    await userEvent.type(input("6-digit code"), "12a");
    await userEvent.type(input("New password"), "newpass2027");
    await userEvent.type(input("Confirm new password"), "newpass2027");
    await userEvent.click(
      screen.getByRole("button", { name: /Reset password/ }),
    );
    expect(screen.getByText("The code is 6 digits.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fetchMock.mockReturnValueOnce(respond(204));
    await userEvent.clear(input("6-digit code"));
    await userEvent.type(input("6-digit code"), "482 913");
    await userEvent.click(
      screen.getByRole("button", { name: /Reset password/ }),
    );
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/login?reset=1"));
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toBe("/api/auth/reset-password");
    expect(JSON.parse(init.body)).toEqual({
      email: "priya@example.com",
      code: "482913",
      password: "newpass2027",
      confirmPassword: "newpass2027",
    });
  });

  it("shows a wrong code under the code field", async () => {
    await reachCodeStep();
    fetchMock.mockReturnValueOnce(
      respond(400, {
        code: "invalid_code",
        message: "That code is wrong or has expired.",
      }),
    );
    await userEvent.type(input("6-digit code"), "000000");
    await userEvent.type(input("New password"), "newpass2027");
    await userEvent.type(input("Confirm new password"), "newpass2027");
    await userEvent.click(
      screen.getByRole("button", { name: /Reset password/ }),
    );
    expect(
      await screen.findByText("That code is wrong or has expired."),
    ).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("can send a new code", async () => {
    await reachCodeStep();
    fetchMock.mockReturnValueOnce(respond(200, { message: SENT }));
    await userEvent.click(
      screen.getByRole("button", { name: "Send a new code" }),
    );
    expect(
      await screen.findByText("We've sent a new code."),
    ).toBeInTheDocument();
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
      email: "priya@example.com",
    });
  });
});
