import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import { VerifyEmailForm } from "@/components/auth/verify-email-form";

function respond(status: number, body?: unknown) {
  return Promise.resolve(
    new Response(body === undefined ? null : JSON.stringify(body), {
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
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const codeInput = () =>
  screen.getByLabelText("6-digit code", { selector: "input" });
const confirm = () =>
  userEvent.click(screen.getByRole("button", { name: /Confirm email/ }));

describe("VerifyEmailForm", () => {
  it("says where the code was sent", () => {
    render(<VerifyEmailForm email="priya@example.com" />);
    expect(screen.getByText("priya@example.com")).toBeInTheDocument();
    expect(codeInput()).toHaveAttribute("autocomplete", "one-time-code");
  });

  it("checks the code is 6 digits before sending", async () => {
    render(<VerifyEmailForm email="priya@example.com" />);
    await confirm();
    expect(
      screen.getByText("Enter the code from the email."),
    ).toBeInTheDocument();
    await userEvent.type(codeInput(), "123");
    await confirm();
    expect(screen.getByText("The code is 6 digits.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("opens the dashboard once the code is right", async () => {
    fetchMock.mockReturnValueOnce(respond(200, { user: {} }));
    render(<VerifyEmailForm email="priya@example.com" />);
    // No button press: the code is checked as soon as the sixth digit is in.
    await userEvent.type(codeInput(), "482 913");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/auth/verify-email");
    expect(JSON.parse(init.body)).toEqual({ code: "482913" });
    expect(push).toHaveBeenCalledWith("/dashboard?welcome=1");
    expect(
      await screen.findByText(/Your email is confirmed/),
    ).toBeInTheDocument();
  });

  it("shows the server's message for a wrong code", async () => {
    const message =
      "That code is wrong or has expired. Check the latest email, or send a new code.";
    fetchMock.mockReturnValueOnce(
      respond(400, { message, code: "invalid_code" }),
    );
    render(<VerifyEmailForm email="priya@example.com" />);
    await userEvent.type(codeInput(), "111111");
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(codeInput()).toHaveAttribute("aria-invalid", "true");
    expect(push).not.toHaveBeenCalled();
    // The button still sends it again (e.g. after a new code was emailed).
    fetchMock.mockReturnValueOnce(respond(200, { user: {} }));
    await confirm();
    await vi.waitFor(() =>
      expect(push).toHaveBeenCalledWith("/dashboard?welcome=1"),
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("pasting the code from the email checks it straight away", async () => {
    fetchMock.mockReturnValueOnce(respond(200, { user: {} }));
    render(<VerifyEmailForm email="priya@example.com" />);
    await userEvent.click(codeInput());
    await userEvent.paste("287387");
    await vi.waitFor(() =>
      expect(push).toHaveBeenCalledWith("/dashboard?welcome=1"),
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      code: "287387",
    });
  });

  it("lets them ask for a new code after a minute", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    fetchMock.mockReturnValueOnce(
      respond(200, { message: "We've sent a new code to priya@example.com." }),
    );
    render(<VerifyEmailForm email="priya@example.com" />);
    const resend = screen.getByRole("button", { name: /Send a new code/ });
    expect(resend).toBeDisabled();
    expect(resend).toHaveTextContent("Send a new code in 60s");
    for (let i = 0; i < 60; i++) {
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
    }
    expect(resend).toBeEnabled();
    await userEvent.click(resend);
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/resend-verification", {
      method: "POST",
    });
    expect(
      await screen.findByText("We've sent a new code to priya@example.com."),
    ).toBeInTheDocument();
    expect(resend).toBeDisabled();
  });
});
