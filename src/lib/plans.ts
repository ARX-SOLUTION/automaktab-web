import { PLAN_KEYS, type Plan, type Plans } from "@/content/plan-prices";

const API_BASE_URL = (
  process.env.CRM_API_BASE_URL || "https://api.automaktab.uz"
).replace(/\/$/, "");

function isPlan(value: unknown): value is Plan {
  if (!value || typeof value !== "object") return false;
  const { monthly_price, max_students, max_branches } = value as Record<string, unknown>;
  const positive = (n: unknown) => Number.isInteger(n) && (n as number) > 0;
  return positive(monthly_price) && positive(max_students) && (max_branches === null || positive(max_branches));
}

const ATTEMPTS = 5;

async function readPlans(): Promise<Plans> {
  const response = await fetch(`${API_BASE_URL}/platform/pricing`, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Pricing API answered ${response.status}`);
  const { data } = (await response.json()) as { data?: Record<string, unknown> };
  if (!data || !PLAN_KEYS.every((key) => isPlan(data[key]))) {
    throw new Error("Pricing API sent an incomplete set of plans");
  }
  return data as Plans;
}

/**
 * Prices saved in the admin panel, at most five minutes old.
 *
 * A dropped connection is tried again. If the API still gives no complete set,
 * a build gets null and the pages keep their "agreed in writing" copy. The live
 * site throws instead: Next.js then keeps serving the last page it made, so a
 * short outage does not take the prices off the site.
 */
export async function getPlans(): Promise<Plans | null> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await readPlans();
    } catch (error) {
      if (attempt < ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 200));
        continue;
      }
      const live = process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
      if (live) throw error;
      return null;
    }
  }
}
