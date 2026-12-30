import { describe, expect, it } from "vitest";
import { isLeadValidationRejected } from "./lead-receipt";

describe("lead delivery acknowledgement", () => {
  it("recognizes only the route's explicit pre-send validation rejection", () => {
    expect(isLeadValidationRejected(400, { errors: { phone: "invalid" } })).toBe(true);
  });

  it.each([
    [400, { error: "unexpected" }], [400, { errors: {} }], [400, { errors: ["invalid"] }],
    [400, null], [400, { errors: { phone: "" } }], [400, { errors: { phone: true } }],
    [429, { errors: { phone: "invalid" } }], [502, { ok: false, code: "delivery_unknown" }],
    [503, { ok: false, code: "delivery_unavailable" }], [200, { ok: true }],
  ])("does not classify status %s as explicit validation rejection", (status, receipt) => {
    expect(isLeadValidationRejected(status as number, receipt)).toBe(false);
  });
});
