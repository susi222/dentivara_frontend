import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

const params = vi.hoisted(() => ({ value: new URLSearchParams("t=tok123") }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => params.value,
  useRouter: () => ({ push: vi.fn() }),
}));

import { UnsubscribePage } from "@/components/emails/unsubscribe-page";
import { EmailChoice } from "@/components/profile/email-choice";

afterEach(() => {
  vi.restoreAllMocks();
  params.value = new URLSearchParams("t=tok123");
});

type Handler = (init?: RequestInit) => [number, unknown];

/** A pretend server: each path answers with [status, body]. */
function server(routes: Record<string, Handler>) {
  return vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (input, init) => {
      const path = String(input).split("?")[0]!;
      const [status, body] = routes[path]?.(init) ?? [404, {}];
      return new Response(JSON.stringify(body), { status });
    });
}

const sent = (fetch: ReturnType<typeof server>, path: string) =>
  fetch.mock.calls
    .filter(
      ([input, init]) => String(input) === path && init?.method === "POST",
    )
    .map(([, init]) => JSON.parse(String(init!.body)));

describe("the unsubscribe page", () => {
  it("unsubscribes with one click, asks why, and can undo it", async () => {
    const fetch = server({
      "/api/emails/unsubscribe": (init) =>
        init?.method === "POST"
          ? [200, { unsubscribeId: "un1" }]
          : [200, { email: "a•••@example.com", subscribed: true }],
      "/api/emails/unsubscribe/reason": () => [200, { saved: true }],
      "/api/emails/resubscribe": () => [200, { subscribed: true }],
    });
    render(<UnsubscribePage />);
    expect(
      await screen.findByRole("heading", {
        name: "Unsubscribe from tips and updates?",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("a•••@example.com")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Unsubscribe" }));
    expect(
      await screen.findByRole("heading", { name: "You're unsubscribed" }),
    ).toBeInTheDocument();
    expect(sent(fetch, "/api/emails/unsubscribe")).toEqual([{ t: "tok123" }]);

    // Sending without a choice asks for one.
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Pick one of the reasons first.",
    );
    await userEvent.click(
      screen.getByRole("radio", { name: "Too many emails" }),
    );
    await userEvent.type(
      screen.getByLabelText(/Anything else/),
      "Weekly is plenty",
    );
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(
      await screen.findByText(/Thank you for telling us/),
    ).toBeInTheDocument();
    expect(sent(fetch, "/api/emails/unsubscribe/reason")).toEqual([
      {
        t: "tok123",
        unsubscribeId: "un1",
        reason: "too_many",
        note: "Weekly is plenty",
      },
    ]);

    await userEvent.click(
      screen.getByRole("button", { name: /Subscribe again/ }),
    );
    expect(
      await screen.findByRole("heading", { name: "You're subscribed again" }),
    ).toBeInTheDocument();
  });

  it("says so when already unsubscribed", async () => {
    server({
      "/api/emails/unsubscribe": () => [
        200,
        { email: "a•••@example.com", subscribed: false },
      ],
    });
    render(<UnsubscribePage />);
    expect(
      await screen.findByRole("heading", {
        name: "You're already unsubscribed",
      }),
    ).toBeInTheDocument();
  });

  it("explains a broken or missing link", async () => {
    server({
      "/api/emails/unsubscribe": () => [
        404,
        { error: "This unsubscribe link isn't valid." },
      ],
    });
    render(<UnsubscribePage />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This unsubscribe link isn't valid.",
    );
    expect(
      screen.getByRole("link", { name: "Go to my Profile" }),
    ).toHaveAttribute("href", "/profile");
  });
});

describe("a link with no token", () => {
  it("explains it without asking the server", async () => {
    params.value = new URLSearchParams();
    const fetch = server({});
    render(<UnsubscribePage />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "This unsubscribe link isn't valid.",
    );
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("turning the emails off on Profile", () => {
  it("asks why and saves the answer", async () => {
    const fetch = server({
      "/api/account/emails": (init) =>
        init?.method === "PUT"
          ? [200, { marketingEmails: false, unsubscribeId: "un9" }]
          : [200, { marketingEmails: true }],
      "/api/account/emails/reason": () => [200, { saved: true }],
    });
    render(<EmailChoice />);
    const box = await screen.findByRole("checkbox", {
      name: "Send me tips and updates by email",
    });
    await vi.waitFor(() => expect(box).toBeChecked());
    await userEvent.click(box);
    await userEvent.click(
      await screen.findByRole("radio", { name: "Not relevant to me" }),
    );
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(
      await screen.findByText(/Thank you for telling us/),
    ).toBeInTheDocument();
    expect(sent(fetch, "/api/account/emails/reason")).toEqual([
      { unsubscribeId: "un9", reason: "not_relevant" },
    ]);
  });
});
