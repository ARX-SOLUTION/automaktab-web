import { afterEach, describe, expect, it, vi } from "vitest";
import { SEO_PAGES } from "@/config/seo-pages";
import { contentUz } from "@/content/uz";
import { SUPPORTED_LOCALES } from "@/i18n/config";
import { buildLlmsFullTxt, buildLlmsTxt } from "@/lib/llms";
import { getPlans } from "@/lib/plans";
import { homeFaq, planCards, priceFrom, pricingCopy, recommendPlan, type Plans } from "./plan-prices";

const PLANS: Plans = {
  start: { monthly_price: 500_000, max_students: 150, max_branches: 1 },
  standard: { monthly_price: 800_000, max_students: 300, max_branches: 3 },
  network: { monthly_price: 1_000_000, max_students: 600, max_branches: null },
};

const plain = (text: string) => text.replace(/\u00a0/g, " ");

describe("plan prices in the copy", () => {
  it("answers how much with the cheapest plan and what it covers", () => {
    expect(plain(priceFrom(PLANS, "uz"))).toBe("Oyiga 500 000 so‘mdan: 1 ta filial, 150 tagacha faol o‘quvchi.");
    expect(plain(priceFrom(PLANS, "ru"))).toBe("От 500 000 сум в месяц: 1 филиал, до 150 активных учеников.");
    expect(priceFrom(PLANS, "en")).toBe("From 500,000 UZS a month: 1 branch, up to 150 active students.");
  });

  it("follows the prices, not the order of the plans", () => {
    const cheaperNetwork = { ...PLANS, network: { ...PLANS.network, monthly_price: 400_000 } };
    expect(plain(priceFrom(cheaperNetwork, "uz"))).toContain("400 000 so‘mdan");
  });

  it("puts every price on a card and into the pricing page's first answer", () => {
    for (const locale of SUPPORTED_LOCALES) {
      const { cards } = planCards(PLANS, locale);
      const copy = pricingCopy(SEO_PAGES.pricing[locale], PLANS, locale);
      expect(cards).toHaveLength(3);
      for (const card of cards) expect(copy.faq?.[0].answer).toContain(card.price);
      expect(copy.faq?.slice(1)).toEqual(SEO_PAGES.pricing[locale].faq?.slice(1));
      expect(copy.description.length).toBeLessThanOrEqual(155);
    }
  });

  it("says that VAT is in the price, under the cards and in the first answer", () => {
    const vat = { uz: "QQS ichida", ru: "НДС включён", en: "VAT included" };
    for (const locale of SUPPORTED_LOCALES) {
      expect(planCards(PLANS, locale).note).toContain(vat[locale]);
      expect(pricingCopy(SEO_PAGES.pricing[locale], PLANS, locale).faq?.[0].answer).toContain(vat[locale]);
      expect(recommendPlan(PLANS, 601, 1, locale).reasons.join()).not.toContain(vat[locale]);
    }
  });

  it("leaves today's copy alone while the prices are not known", () => {
    expect(pricingCopy(SEO_PAGES.pricing.uz, null, "uz")).toBe(SEO_PAGES.pricing.uz);
    expect(homeFaq(contentUz.faq, null, "uz")).toBe(contentUz.faq);
  });

  it("replaces the price question on the home page and nothing else", () => {
    expect(contentUz.faq.items[0].question).toBe("Narxi qancha?");
    const faq = homeFaq(contentUz.faq, PLANS, "uz");
    expect(faq.items[0].answer).toBe(priceFrom(PLANS, "uz"));
    expect(faq.items.slice(1)).toEqual(contentUz.faq.items.slice(1));
  });

  it("gives AI search the same prices and no leftover written-offer answer", () => {
    expect(buildLlmsTxt(PLANS)).toContain("from 500,000 UZS a month");
    const full = plain(buildLlmsFullTxt(PLANS));
    expect(full).toContain("Boshlang‘ich 500 000, Standart 800 000, Tarmoq 1 000 000 so‘m");
    expect(full).not.toContain("qarab yozma taklifda beriladi");
  });
});

describe("recommendPlan", () => {
  const recommend = (students: number, branches: number, plans = PLANS) => {
    const { key, title, reasons } = recommendPlan(plans, students, branches, "uz");
    return { key, title, reasons: reasons.map(plain) };
  };

  it("picks the cheapest plan that fits and says what one student costs", () => {
    expect(recommend(100, 1)).toEqual({
      key: "start",
      title: "Sizga Boshlang‘ich mos.",
      reasons: [
        "100 ta o‘quvchi va 1 ta filial bemalol sig‘adi.",
        "Bir o‘quvchiga oyiga taxminan 5 000 so‘m tushadi.",
        "Yana 50 ta o‘quvchi qo‘shilsa ham narx o‘zgarmaydi.",
      ],
    });
  });

  it.each([
    [150, 1, "start"],
    [151, 1, "standard"],
    [100, 2, "standard"],
    [300, 3, "standard"],
    [300, 4, "network"],
    [600, 10, "network"],
    [601, 1, null],
  ])("%i students and %i branches: %s", (students, branches, key) => {
    expect(recommend(students, branches).key).toBe(key);
  });

  it("names the limit that rules the smaller plan out", () => {
    expect(recommend(200, 1).reasons[0]).toBe("Boshlang‘ich yetmaydi: unda 150 tagacha faol o‘quvchi.");
    expect(recommend(100, 2).reasons[0]).toBe("Boshlang‘ich yetmaydi: unda 1 ta filial.");
  });

  it("offers a talk instead of a plan when the school is larger than all of them", () => {
    expect(recommend(650, 1).reasons).toEqual(["O‘quvchi 600 tadan ko‘p bo‘lsa, narxni kelishamiz."]);
  });

  it("blames the branches, not the students, when the branches are what does not fit", () => {
    const capped = { ...PLANS, network: { ...PLANS.network, max_branches: 5 } };
    expect(recommend(100, 8, capped)).toEqual({
      key: null,
      title: "Sizga narxni alohida kelishamiz.",
      reasons: ["Filiallaringiz tariflardagidan ko‘p."],
    });
  });

  it("blames neither limit alone when each plan is short of something else", () => {
    const crossed = {
      start: { ...PLANS.start, max_students: 1000, max_branches: 1 },
      standard: { ...PLANS.standard, max_students: 100, max_branches: 3 },
      network: { ...PLANS.network, max_students: 100, max_branches: null },
    };
    expect(recommend(500, 2, crossed).reasons).toEqual(["Bunday hajm bitta tarifga sig‘maydi."]);
  });

  it("follows the prices saved in the admin panel, not the order of the plans", () => {
    const cheapNetwork = { ...PLANS, network: { ...PLANS.network, monthly_price: 400_000 } };
    expect(recommend(100, 1, cheapNetwork).key).toBe("network");
  });
});

describe("getPlans", () => {
  afterEach(() => vi.unstubAllGlobals());
  const answer = (body: unknown, status = 200) =>
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));

  it("reads the saved prices", async () => {
    answer({ success: true, data: PLANS });
    await expect(getPlans()).resolves.toEqual(PLANS);
  });

  it.each([
    ["an error", { success: false }, 404],
    ["no data", { success: true }, 200],
    ["a missing plan", { data: { start: PLANS.start, standard: PLANS.standard } }, 200],
    ["a zero price", { data: { ...PLANS, start: { ...PLANS.start, monthly_price: 0 } } }, 200],
    ["a missing limit", { data: { ...PLANS, network: { monthly_price: 1, max_students: 1 } } }, 200],
  ])("shows no price on %s", async (_name, body, status) => {
    answer(body, status);
    await expect(getPlans()).resolves.toBeNull();
  });

  it("shows no price when the API is down", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    await expect(getPlans()).resolves.toBeNull();
  });
});
