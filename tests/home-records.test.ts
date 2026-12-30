import { describe, expect, it } from "vitest";
import { contentEn } from "@/content/en";
import { contentRu } from "@/content/ru";
import { contentUz } from "@/content/uz";
import { BRANCH_REVENUE, NEW_STUDENTS, PAYMENTS, REVENUE } from "@/content/home-records";
import { formatMillions, groupDigits } from "@/lib/money";

const LOCALES = [["uz", contentUz], ["ru", contentRu], ["en", contentEn]] as const;
const digits = (text: string) => Number(text.replace(/\D/g, ""));

describe("home page example day", () => {
  it("adds up: payments make the branches, branches make the day", () => {
    expect(REVENUE).toBe(14_800_000);
    expect(BRANCH_REVENUE.map((branch) => branch.sum)).toEqual([7_200_000, 4_600_000, 3_000_000]);
    expect(BRANCH_REVENUE.reduce((sum, branch) => sum + branch.sum, 0)).toBe(REVENUE);
    expect(new Set(PAYMENTS.map((payment) => payment.order)).size).toBe(PAYMENTS.length);
    expect(new Set(NEW_STUDENTS.map((student) => student.order)).size).toBe(NEW_STUDENTS.length);
  });

  it.each(LOCALES)("says the same figures in the %s copy as in the drawing", (_locale, content) => {
    const [, day, branches] = content.stage.views;
    expect(day.spoken).toContain(groupDigits(REVENUE));
    expect(day.spoken).toContain(String(PAYMENTS.length));
    for (const { branch, sum } of BRANCH_REVENUE) {
      expect(branches.spoken).toContain(`${content.records.branches[branch]} ${groupDigits(sum)}`);
    }
    expect(branches.rest).toContain(content.records.branches[0]);
  });

  it.each(LOCALES)("moves one %s payment by exactly its amount in every row", (_locale, content) => {
    const [payment] = content.stage.records;
    const amount = digits(payment.what);
    const [debt, branch, report] = payment.rows.map(([, before, after]) => digits(after) - digits(before));
    expect(amount).toBe(PAYMENTS[0].amount);
    expect([debt, branch, report]).toEqual([-amount, amount, amount]);
    expect(digits(payment.rows[1][2])).toBe(BRANCH_REVENUE[0].sum);
    expect(digits(payment.rows[2][2])).toBe(REVENUE);
  });

  it.each(LOCALES)("keeps the %s question windows consistent with their own headline", (_locale, content) => {
    const { fuel, ads, driving, debt } = content.questions;
    expect(fuel.answer).toContain(groupDigits(fuel.receipts.reduce((sum, receipt) => sum + receipt.amount, 0)));
    const [people, students] = ads.answer.match(/\d+/g)!.map(Number);
    expect(ads.stages.reduce((sum, stage) => sum + stage.count, 0)).toBe(people);
    expect(ads.stages.at(-1)!.count).toBe(students);
    expect(ads.note).toContain(String(people - students));
    const [done, left] = driving.answer.match(/\d+[.,]\d+/g)!.map((hours) => Number(hours.replace(",", ".")));
    expect(done + left).toBe(digits(driving.quota));
    expect(debt.debtors.reduce((sum, debtor) => sum + debtor.amount, 0)).toBe(5_400_000);
  });

  it("writes millions the same way on the server and in every browser", () => {
    expect(formatMillions(750_000, ",")).toBe("0,75");
    expect(formatMillions(REVENUE, ".")).toBe("14.8");
    expect(formatMillions(3_500_000, ",")).toBe("3,5");
  });
});
