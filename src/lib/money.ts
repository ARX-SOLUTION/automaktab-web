const digits = new Intl.NumberFormat("fr-FR");

/** Groups thousands with a space, as the product does: 3500000 -> "3 500 000". */
export function groupDigits(amount: number): string {
  return digits.format(amount).replace(/\u202F/g, " ");
}

/** Shows a sum in millions: 750000 -> "0,75". Written by hand, as Chrome has no Uzbek number data and would disagree with the server. */
export function formatMillions(amount: number, decimal: "," | "."): string {
  return String(amount / 1e6).replace(".", decimal);
}

/**
 * Formats a numeric amount as Uzbek soums with space thousands separator.
 * Example: 3500000 -> "3 500 000 so‘m"
 * Adheres to design.md §3.3 and §10.1 (Uzbek single quote ‘ U+2018).
 */
export function formatMoney(amount: number): string {
  return `${groupDigits(amount)} so‘m`;
}
