import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import SiteFooter from "@/components/landing/SiteFooter";
import { getSeoPagePath, SEO_DETAIL_PAGE_IDS, SEO_LEGAL_PAGE_IDS, SEO_PAGES, SEO_RELATED_PAGE_IDS } from "@/config/seo-pages";

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn<() => string | null>() }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  usePathname,
  useRouter: () => ({ push: vi.fn() }),
}));

afterEach(() => usePathname.mockReset());

describe("site footer navigation", () => {
  it.each(["uz", "ru", "en"] as const)("server renders all localized SEO links in %s", (locale) => {
    const html = renderToStaticMarkup(createElement(SiteFooter, { locale }));
    for (const id of [...SEO_RELATED_PAGE_IDS, ...SEO_DETAIL_PAGE_IDS, ...SEO_LEGAL_PAGE_IDS]) {
      expect(html).toContain(`href="${getSeoPagePath(id, locale)}">${SEO_PAGES[id][locale].eyebrow.replaceAll("&", "&amp;")}</a>`);
    }
  });

  it("preserves the article suffix and falls back to the available blog index", () => {
    usePathname.mockReturnValue("/ru/blog/available-article");
    const html = renderToStaticMarkup(createElement(SiteFooter, { locale: "ru", availableLocales: ["uz", "ru"] }));
    expect(html).toContain('href="/blog/available-article" aria-label="UZ (O‘zbekcha)"');
    expect(html).toContain('href="/ru/blog/available-article" aria-label="RU (Русский)"');
    expect(html).toContain('href="/en/blog" aria-label="EN (English)"');
  });

  it("keeps locale fallback when the current path is unavailable", () => {
    usePathname.mockReturnValue(null);
    const html = renderToStaticMarkup(createElement(SiteFooter, { locale: "en" }));
    expect(html).toContain('href="/" aria-label="UZ (O‘zbekcha)"');
    expect(html).toContain('href="/ru" aria-label="RU (Русский)"');
    expect(html).toContain('href="/en" aria-label="EN (English)"');
  });
});
