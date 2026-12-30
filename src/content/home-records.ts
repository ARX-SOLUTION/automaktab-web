/**
 * The example day behind the home page. The tiles, the morning report, the grains and
 * the branch bars all read these rows, so one figure cannot contradict another.
 * Rows are in drawing order; `order` is the order in which the records happened.
 */

export type TileTone = "plain" | "line" | "ink";

export const PAYMENTS = [
  { person: "D. Ergasheva", branch: 0, amount: 750000, time: "17:30", order: 9, tone: "plain" },
  { person: "J. Karimov", branch: 1, amount: 1750000, time: "09:48", order: 1, tone: "line" },
  { person: "B. Rahimov", branch: 0, amount: 3500000, time: "09:12", order: 0, tone: "ink" },
  { person: "M. Yo‘ldosheva", branch: 0, amount: 1750000, time: "10:40", order: 3, tone: "plain" },
  { person: "N. Tosheva", branch: 1, amount: 1750000, time: "11:20", order: 4, tone: "plain" },
  { person: "S. Aliyev", branch: 0, amount: 1200000, time: "13:05", order: 5, tone: "plain" },
  { person: "M. Usmonova", branch: 2, amount: 1750000, time: "10:05", order: 2, tone: "line" },
  { person: "O. Nazarov", branch: 1, amount: 1100000, time: "15:15", order: 7, tone: "plain" },
  { person: "D. Yusupov", branch: 2, amount: 700000, time: "14:20", order: 6, tone: "line" },
  { person: "Z. Abdullayeva", branch: 2, amount: 550000, time: "16:45", order: 8, tone: "plain" },
] as const satisfies ReadonlyArray<{ person: string; branch: 0 | 1 | 2; amount: number; time: string; order: number; tone: TileTone }>;

export const NEW_STUDENTS = [
  { person: "K. Rasulova", branch: 2, group: "S-09", order: 7, tone: "line" },
  { person: "Sh. Tursunov", branch: 0, group: "T-26", order: 0, tone: "plain" },
  { person: "F. Saidova", branch: 1, group: "Y-14", order: 4, tone: "line" },
  { person: "I. Qodirov", branch: 0, group: "T-26", order: 2, tone: "plain" },
  { person: "A. Hamidov", branch: 1, group: "Y-14", order: 3, tone: "plain" },
  { person: "Sh. Mirzayeva", branch: 0, group: "T-26", order: 1, tone: "ink" },
  { person: "R. Tojiyev", branch: 1, group: "Y-14", order: 5, tone: "plain" },
  { person: "G. Karimova", branch: 0, group: "T-26", order: 6, tone: "line" },
] as const satisfies ReadonlyArray<{ person: string; branch: 0 | 1 | 2; group: string; order: number; tone: TileTone }>;

export const REVENUE = PAYMENTS.reduce((sum, payment) => sum + payment.amount, 0);

/** Each branch's payments, largest first, with their sum. */
export const BRANCH_REVENUE = ([0, 1, 2] as const).map((branch) => {
  const amounts: number[] = PAYMENTS.filter((payment) => payment.branch === branch).map((payment) => payment.amount);
  amounts.sort((first, second) => second - first);
  return { branch, amounts, sum: amounts.reduce((sum, amount) => sum + amount, 0) };
});
