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

/**
 * Prices saved in the admin panel, at most five minutes old. Null when the API
 * does not answer with a complete set: pages then keep their "agreed in
 * writing" copy instead of showing a wrong or partial price.
 */
export async function getPlans(): Promise<Plans | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/platform/pricing`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const { data } = (await response.json()) as { data?: Record<string, unknown> };
    return data && PLAN_KEYS.every((key) => isPlan(data[key])) ? (data as Plans) : null;
  } catch {
    return null;
  }
}
