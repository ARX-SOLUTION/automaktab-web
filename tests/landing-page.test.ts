import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { contentUz } from "@/content/uz";
import { contentRu } from "@/content/ru";
import { contentEn } from "@/content/en";
import { formatMoney } from "@/lib/money";
import { normalizePhone } from "@/lib/utils";
import LandingPage from "@/components/landing/LandingPage";
import ProductScene from "@/components/landing/ProductScene";
import MorningReportWidget from "@/components/landing/MorningReportWidget";
import { buildDemoUrl } from "@/lib/analytics";
import { buildHomeMetadata } from "@/app/home-metadata";
import { generateMetadata as seoMetadata } from "@/app/[locale]/[...seoPath]/page";
import ChangelogPage from "@/app/[locale]/changelog/page";
import { GET as indexNowKey } from "@/app/indexnow.txt/route";
import { SEO_DETAIL_PAGE_IDS, SEO_PAGES, SEO_PAGE_IDS, getSeoPagePath } from "@/config/seo-pages";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn() }),
}));

/** Turns React's HTML entities back into the characters the copy uses. */
function unescape(html: string) {
  return html.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
}

describe("automaktab.uz marketing page verification", () => {
  it.each([
    ["uz", contentUz],
    ["ru", contentRu],
    ["en", contentEn],
  ] as const)("answers every %s question in the HTML before JavaScript runs", (locale, content) => {
    const html = renderToStaticMarkup(createElement(LandingPage, { locale }));
    const { debt, car, fuel, repair, driving, ads, audit } = content.questions;
    const questions = [debt, car, fuel, repair, driving, ads, audit];
    const asked = [...html.matchAll(/<h3 class="ask">(.*?)<\/h3>/g)].map((match) => unescape(match[1]));

    expect(asked).toEqual(questions.map((question) => question.ask));
    for (const question of questions) {
      expect(unescape(html)).toContain(question.reply);
      expect(unescape(html)).toContain(question.note);
    }
    for (const question of [car, fuel, repair, driving, ads, audit]) expect(unescape(html)).toContain(question.answer);
    for (const [label, , after] of content.stage.records[0].rows) {
      expect(unescape(html)).toContain(label);
      expect(unescape(html)).toContain(after);
    }
    expect(html).not.toMatch(/visibility:\s*hidden|opacity:\s*0/);
    expect(html).not.toMatch(/(?:\/images\/demo\/|%2Fimages%2Fdemo%2F)/i);
  });
  it.each([contentUz, contentRu, contentEn])("shows exactly three illustrative branches and their computed report total", (content) => {
    const html = renderToStaticMarkup(createElement(MorningReportWidget, { content: content.morningReport }));
    expect(html.match(/data-report-branch=/g)).toHaveLength(3);
    expect(html).toContain('data-report-total-revenue="14800000"');
    expect(html).toContain('data-report-total-students="8"');
    expect(html).toContain(content.morningReport.botSub);
    expect(html).toContain(content.morningReport.sampleCaption);
    for (const branch of content.morningReport.branches) expect(html).toContain(branch.name);
    const changed = renderToStaticMarkup(createElement(MorningReportWidget, { content: {
      ...content.morningReport,
      branches: [{ ...content.morningReport.branches[0], revenue: 7201000, students: 5 }, content.morningReport.branches[1], content.morningReport.branches[2]],
    } }));
    expect(changed).toContain('data-report-total-revenue="14801000"');
    expect(changed).toContain('data-report-total-students="9"');
  });
  it.each([[contentUz, "7 200 000"], [contentRu, "7 200 000"], [contentEn, "7,200,000"]] as const)("renders stable readable report separators", (content, expected) => {
    const html = renderToStaticMarkup(createElement(MorningReportWidget, { content: content.morningReport }));
    expect(html).toContain(`<td>${expected}<small>`);
    expect(html).not.toMatch(/[\u00a0\u202f]/);
  });
  it.each(["uz", "ru", "en"] as const)("links every public SEO page and separates demo from trial in %s", (locale) => {
    const html = renderToStaticMarkup(createElement(LandingPage, { locale }));
    for (const id of SEO_PAGE_IDS) {
      if ((SEO_DETAIL_PAGE_IDS as readonly string[]).includes(id)) continue;
      expect(html.includes(`href="${getSeoPagePath(id, locale)}"`)).toBe(true);
    }
    const copy = JSON.stringify([SEO_PAGES.pricing[locale], SEO_PAGES.terms[locale]]);
    expect(copy).not.toMatch(/bepul sinov|бесплатн|free trial/i);
  });
  it("keeps localized sharing metadata and released changelog schema", async () => {
    for (const locale of ["uz", "ru", "en"] as const) {
      const home = buildHomeMetadata(locale);
      expect(home.keywords).toBeUndefined();
      expect(home.description).not.toMatch(/бесплатно|free for 14 days/);
      const page = await seoMetadata({
        params: Promise.resolve({ locale, seoPath: ["features", "payments-and-debt"] }),
      });
      expect(page.openGraph).toMatchObject({
        images: home.openGraph?.images,
        url: `https://automaktab.uz${locale === "uz" ? "" : `/${locale}`}/features/payments-and-debt`,
      });
      expect(page.twitter).toMatchObject({ images: home.twitter?.images });
    }
    const html = renderToStaticMarkup(await ChangelogPage({ params: Promise.resolve({ locale: "uz" }) }));
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
    expect(schema.releaseNotes.length).toBeGreaterThan(0);
    expect(schema.releaseNotes.every((note: unknown) => typeof note === "string")).toBe(true);
    expect(schema.releaseNotes.join(" ")).not.toContain("v3.0.0");
  });
  it.each([contentUz, contentRu, contentEn])("renders every role example as labelled static content", (content) => {
    for (const kind of ["director", "registrar", "teacher", "accountant"] as const) {
      const html = renderToStaticMarkup(createElement(ProductScene, { kind, content: content.scenes }));
      expect(html).toContain(content.scenes[kind].title);
      expect(html).toContain(content.scenes.sampleLabel);
      expect(html).not.toContain('<img');
      expect(html).not.toContain('visibility:hidden');
      expect(html).not.toContain('opacity:0');
    }
  });

  it.each(["uz", "ru", "en"] as const)("sends every %s demo action to the tracked CRM login", (locale) => {
    const html = renderToStaticMarkup(createElement(LandingPage, { locale }));
    for (const place of ["header", "header_menu", "hero_lane", "questions", "offer"]) {
      expect(html).toContain(`href="${buildDemoUrl(place).replaceAll("&", "&amp;")}"`);
    }
    expect(html).not.toContain("https://demo.automaktab.uz");
  });

  it("strictly enforces Uzbek curly apostrophe ‘ (U+2018) and ’ (U+2019) over straight quotes", () => {
    const json = JSON.stringify(contentUz);
    // Disallow common words with straight quotes
    expect(json).not.toMatch(/o'q/i);
    expect(json).not.toMatch(/o'quvchi/i);
    expect(json).not.toMatch(/g'oy/i);
    expect(json).not.toMatch(/ma'lumot/i);
    expect(json).not.toMatch(/to'lov/i);
    expect(json).not.toMatch(/ko'r/i);
    expect(json).not.toMatch(/yo'l/i);
    expect(json).not.toContain("'");

    // Verify correct characters are present
    expect(json).toMatch(/o‘q/i);
    expect(json).toMatch(/ma’lumot/i);
    expect(json).toMatch(/to‘lov/i);
    expect(json).toMatch(/ko‘r/i);
    expect(json).toMatch(/yo‘l/i);
  });

  it("formats currency in mono style with space separators", () => {
    expect(formatMoney(3500000)).toBe("3 500 000 so‘m");
    expect(formatMoney(4432546000)).toBe("4 432 546 000 so‘m");
  });

  it("normalizes phone numbers to +998XXXXXXXXX format", () => {
    expect(normalizePhone("901234567")).toBe("+998901234567");
    expect(normalizePhone("+998 90 123 45 67")).toBe("+998901234567");
    expect(normalizePhone("+998 (90) 123-45-67")).toBe("+998901234567");
  });

  it("tells the visitor how the demo opens, without promising a passwordless one", () => {
    const html = renderToStaticMarkup(createElement(LandingPage, { locale: "uz" }));
    expect(unescape(html)).toContain(contentUz.pricing.demoStep.login);
    expect(html).not.toMatch(/parolsiz/i);
  });

  it("verifies full Uzbek (uz), Russian (ru), and English (en) localization completeness and antislop rules", () => {
    for (const content of [contentUz, contentRu, contentEn]) {
      expect(content.morningReport.bullets).toHaveLength(3);
      expect(content.stage.records).toHaveLength(4);
      for (const record of content.stage.records) expect(record.rows).toHaveLength(4);
      expect(content.pricing.vows).toHaveLength(3);
      expect(content.faq.items).toHaveLength(8);

      // Antislop rule R-02: Zero em dashes in newly authored content across all languages
      const json = JSON.stringify(content);
      expect(json).not.toContain("—");
    }
  });

  it("keeps landing copy within the ADR 0005 budget", () => {
    const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
    const locales = [
      { content: contentUz, banned: ["1 kunda", "1 ish kuni"] },
      { content: contentRu, banned: ["1 день", "рабочего дня"] },
      { content: contentEn, banned: ["1 day", "business day"] },
    ];

    for (const { content, banned } of locales) {
      expect(words(`${content.hero.titleStart} ${content.hero.titleMuted} ${content.hero.titleEnd}`)).toBeLessThanOrEqual(10);

      const { debt, car, fuel, repair, driving, ads, audit } = content.questions;
      const lines = [
        content.hero.description,
        content.pricing.demoStep.note,
        content.pricing.trialStep.note,
        ...content.stage.views.map((view) => view.text),
        ...content.pricing.vows.map((vow) => `${vow.lead} ${vow.text}`),
        ...content.faq.items.map((item) => item.answer),
      ];
      for (const line of lines) expect(words(line)).toBeLessThanOrEqual(35);
      expect(words(content.hero.description)).toBeLessThanOrEqual(25);
      for (const question of [debt, car, fuel, repair, driving, ads, audit]) {
        expect(words(question.ask)).toBeLessThanOrEqual(6);
        expect(words(question.reply)).toBeLessThanOrEqual(6);
        expect(words(question.note)).toBeLessThanOrEqual(12);
      }

      const json = JSON.stringify(content);
      for (const phrase of ["RBAC", "settlements", "Leaflet", ...banned]) {
        expect(json).not.toContain(phrase);
      }
    }
  });
});

describe("search engine verification", () => {
  it("renders verification tags and the IndexNow key only when configured", async () => {
    vi.stubEnv("GOOGLE_SITE_VERIFICATION", "");
    vi.stubEnv("YANDEX_VERIFICATION", "");
    vi.stubEnv("BING_SITE_VERIFICATION", "");
    vi.stubEnv("INDEXNOW_KEY", "");
    try {
      expect(buildHomeMetadata("uz").verification).toBeUndefined();
      expect(indexNowKey().status).toBe(404);

      vi.stubEnv("GOOGLE_SITE_VERIFICATION", "g-token");
      vi.stubEnv("BING_SITE_VERIFICATION", "b-token");
      vi.stubEnv("INDEXNOW_KEY", "abc123");
      expect(buildHomeMetadata("ru").verification).toEqual({ google: "g-token", other: { "msvalidate.01": "b-token" } });
      expect(await indexNowKey().text()).toBe("abc123");
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe("driving practice claims", () => {
  it.each([contentUz, contentRu, contentEn])("does not promise per-lesson distance tracking", (content) => {
    expect(JSON.stringify([content.questions.driving, content.scenes.driving])).not.toMatch(/masofa|пробег|odometer|distance/i);
  });
});
