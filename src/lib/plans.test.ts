import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getPlans } from "./plans";

const PLAN = { monthly_price: 500000, max_students: 150, max_branches: null };
const PLANS = { start: PLAN, standard: PLAN, network: PLAN };
const answer = (data: unknown, status = 200) => new Response(JSON.stringify({ success: true, data }), { status });
const dropped = () => Promise.reject(new TypeError("fetch failed"));

describe("getPlans", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", request);
    vi.stubEnv("NODE_ENV", "production");
  });

  afterEach(() => {
    request.mockReset();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  async function settle() {
    const result = getPlans().catch((error: Error) => error);
    await vi.runAllTimersAsync();
    return result;
  }

  it("tries again after a dropped connection", async () => {
    request.mockImplementationOnce(dropped).mockImplementationOnce(dropped).mockResolvedValueOnce(answer(PLANS));
    expect(await settle()).toEqual(PLANS);
    expect(request).toHaveBeenCalledTimes(3);
  });

  it("builds the pages without prices when the API never answers", async () => {
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    request.mockImplementation(dropped);
    expect(await settle()).toBeNull();
  });

  it("throws on the live site, so the last good page stays", async () => {
    request.mockImplementation(dropped);
    expect(await settle()).toBeInstanceOf(Error);
  });

  it("never returns an incomplete set or an error answer as prices", async () => {
    request.mockImplementation(async () => answer({ start: PLAN }));
    expect(await settle()).toBeInstanceOf(Error);
    request.mockImplementation(async () => answer(PLANS, 500));
    expect(await settle()).toBeInstanceOf(Error);
  });
});
