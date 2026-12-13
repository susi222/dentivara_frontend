// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isWaiting, load, SLOW_AFTER_MS } from "@/lib/load";

const answer = (status: number) => new Response(null, { status });
const fetchMock = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("load", () => {
  it("asks once when the server answers", async () => {
    fetchMock.mockResolvedValue(answer(200));
    expect((await load("/api/saved")).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("tries again while the server is busy, showing the message meanwhile", async () => {
    fetchMock
      .mockResolvedValueOnce(answer(503))
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(answer(200));
    const result = load("/api/saved");
    await vi.advanceTimersByTimeAsync(500);
    expect(isWaiting()).toBe(true);
    await vi.advanceTimersByTimeAsync(4_000);
    expect((await result).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(isWaiting()).toBe(false);
  });

  it("gives up after three tries", async () => {
    fetchMock.mockImplementation(async () => answer(503));
    const result = load("/api/saved");
    await vi.advanceTimersByTimeAsync(10_000);
    expect((await result).status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(isWaiting()).toBe(false);
  });

  it.each([400, 401, 403, 404, 409, 429])(
    "does not repeat a %i answer",
    async (status) => {
      fetchMock.mockResolvedValue(answer(status));
      expect((await load("/api/saved")).status).toBe(status);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );

  it("stops when the page no longer needs the data", async () => {
    fetchMock.mockImplementation(async () => answer(503));
    const controller = new AbortController();
    const result = load("/api/saved", { signal: controller.signal });
    const stopped = expect(result).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(500);
    controller.abort();
    await stopped;
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(isWaiting()).toBe(false);
  });

  it("shows the message for a read that is only slow", async () => {
    let finish: (res: Response) => void = () => {};
    fetchMock.mockReturnValue(new Promise<Response>((r) => (finish = r)));
    const result = load("/api/saved");
    await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS - 1);
    expect(isWaiting()).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(isWaiting()).toBe(true);
    finish(answer(200));
    await result;
    expect(isWaiting()).toBe(false);
  });
});
