import { afterEach, describe, expect, it, vi } from "vitest";
import { submitAuthForm } from "@/lib/auth/client";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

function mockFetch(response: Response | Error) {
  const fn = vi.fn(() =>
    response instanceof Error
      ? Promise.reject(response)
      : Promise.resolve(response),
  );
  vi.stubGlobal("fetch", fn);
  return fn;
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

afterEach(() => vi.unstubAllGlobals());

describe("submitAuthForm", () => {
  const signup = {
    firstName: "Priya",
    lastName: "Sharma",
    email: "priya@example.com",
    phone: "+91 98765 43210",
    password: "dental2026",
    confirmPassword: "dental2026",
  };

  it("posts the form as JSON and returns null on success", async () => {
    const fetch = mockFetch(json(201, { user: {} }));

    expect(await submitAuthForm("/api/auth/register", form(signup))).toBeNull();
    expect(fetch).toHaveBeenCalledWith("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(signup),
    });
  });

  it("returns backend field errors and keeps the name, email and phone, never the password", async () => {
    mockFetch(
      json(409, {
        errors: { email: ["An account with this email already exists."] },
      }),
    );

    const state = await submitAuthForm("/api/auth/register", form(signup));

    expect(state).toEqual({
      errors: { email: ["An account with this email already exists."] },
      // 409: the form shows "An account already exists…" with a way to log in.
      code: "account_exists",
      values: {
        firstName: "Priya",
        lastName: "Sharma",
        email: "priya@example.com",
        phone: "+91 98765 43210",
      },
    });
  });

  it("does not call other field errors an existing account", async () => {
    mockFetch(json(400, { errors: { phone: ["Enter your phone number."] } }));
    const state = await submitAuthForm("/api/auth/register", form(signup));
    expect(state?.code).toBeUndefined();
  });

  it("returns the backend message for invalid credentials", async () => {
    mockFetch(json(401, { message: "Invalid email or password." }));

    const state = await submitAuthForm(
      "/api/auth/login",
      form({ email: "priya@example.com", password: "nope12345" }),
    );

    expect(state?.message).toBe("Invalid email or password.");
  });

  it("explains when the server cannot be reached", async () => {
    mockFetch(new TypeError("Failed to fetch"));
    const state = await submitAuthForm("/api/auth/login", form({}));
    expect(state?.message).toMatch(/couldn't reach the server/);
  });

  it("falls back to a generic message for unexpected errors", async () => {
    mockFetch(new Response("<html>bad gateway</html>", { status: 502 }));
    const state = await submitAuthForm("/api/auth/login", form({}));
    expect(state?.message).toBe("Something went wrong. Please try again.");
  });
});
