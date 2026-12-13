// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { isCrossSiteChange } from "@/lib/same-origin";
import { proxy } from "@/proxy";

const HOST = "dentivara.example";
const headers = (values: Record<string, string>) =>
  new Headers({ host: HOST, ...values });

describe("isCrossSiteChange", () => {
  it("allows changes sent from the site itself", () => {
    const own = headers({ origin: `https://${HOST}` });
    expect(isCrossSiteChange("POST", own)).toBe(false);
  });

  it("recognises the visitor's address behind a hosting proxy", () => {
    const forwarded = new Headers({
      host: "internal.example",
      "x-forwarded-host": HOST,
      origin: `https://${HOST}`,
    });
    expect(isCrossSiteChange("PATCH", forwarded)).toBe(false);
  });

  it.each([
    "https://evil.example",
    `https://${HOST}.evil.example`,
    `https://other.${HOST}`,
    `https://${HOST}:8443`,
    "null",
  ])("refuses changes from %s", (origin) => {
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
      expect(isCrossSiteChange(method, headers({ origin }))).toBe(true);
    }
  });

  it("leaves reads and requests without an Origin alone", () => {
    const other = headers({ origin: "https://evil.example" });
    expect(isCrossSiteChange("GET", other)).toBe(false);
    expect(isCrossSiteChange("POST", headers({}))).toBe(false);
  });
});

describe("proxy on /api", () => {
  const send = (origin: string) =>
    proxy(
      new NextRequest(`https://${HOST}/api/auth/logout`, {
        method: "POST",
        headers: { host: HOST, origin },
      }),
    );

  it("answers 403 to another website", async () => {
    const res = await send("https://evil.example");
    expect(res.status).toBe(403);
    expect(await res.json()).toHaveProperty("error");
  });

  it("passes the site's own calls on, without a login redirect", async () => {
    const res = await send(`https://${HOST}`);
    expect(res.headers.get("x-middleware-next")).toBe("1");
    expect(res.headers.get("location")).toBeNull();
  });
});
