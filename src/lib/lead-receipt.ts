/** The lead route rejects this response shape before attempting delivery. */
export function isLeadValidationRejected(status: number, receipt: unknown): boolean {
  if (status !== 400 || !receipt || typeof receipt !== "object" || !("errors" in receipt)) return false;
  const errors = receipt.errors;
  return Boolean(errors && typeof errors === "object" && !Array.isArray(errors) &&
    Object.values(errors).some((message) => typeof message === "string" && message.length > 0));
}
