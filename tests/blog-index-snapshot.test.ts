import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn() }),
}));
import BlogIndex, { generateMetadata } from "@/app/[locale]/blog/page";
import { generateStaticParams, generateMetadata as articleMetadata } from "@/app/[locale]/blog/[slug]/page";
import sitemap from "@/app/sitemap";
import { GET as feed } from "@/app/feed.xml/route";
import type { BlogPost } from "@/lib/blog";
import type { Locale } from "@/i18n/config";

function detail(slug: string, changes: Partial<BlogPost> = {}): BlogPost {
  return {
    id: slug, slug, tags: [], status: "published",
    published_at: "2026-10-01T00:00:00Z",
    title_uz: `UZ ${slug}`, title_ru: `RU ${slug}`, title_en: `EN ${slug}`,
    excerpt_uz: "UZ excerpt", excerpt_ru: "RU excerpt", excerpt_en: "EN excerpt",
    cover_image_url: null, view_count: 0,
    body_uz: "UZ body", body_ru: "RU body", body_en: "EN body",
    created_at: "2026-09-30T00:00:00Z", updated_at: "2026-10-01T00:00:00Z",
    ...changes,
  };
}
function summary(slug: string, locales: unknown, changes: Record<string, unknown> = {}) {
  const post = detail(slug);
  const { body_uz, body_ru, body_en, created_at, updated_at, ...card } = post;
  void [body_uz, body_ru, body_en, created_at, updated_at];
  return { ...card, available_locales: locales, ...changes };
}
function api(items: unknown[], details: Record<string, BlogPost | number | Error> = {}) {
  let active = 0;
  let peak = 0;
  const paths: string[] = [];
  vi.stubGlobal("fetch", vi.fn(async (input: string, init?: RequestInit) => {
    expect(init).toEqual({ next: { revalidate: 3600 } });
    const u = new URL(input);
    paths.push(u.pathname);
    if (u.pathname === "/blog-posts") return Response.json({ success: true, data: { items } });
    const slug = decodeURIComponent(u.pathname.slice("/blog-posts/".length));
    const result = details[slug] ?? 404;
    active++;
    peak = Math.max(peak, active);
    await new Promise(resolve => setTimeout(resolve, 1));
    active--;
    if (result instanceof Error) throw result;
    return typeof result === "number" ? new Response(null, { status: result }) :
      Response.json({ success: true, data: result });
  }));
  return { paths, peak: () => peak };
}
const params = (locale: Locale = "uz") => ({ params: Promise.resolve({ locale }) });
async function render(locale: Locale = "uz") {
  return renderToStaticMarkup(await BlogIndex(params(locale)));
}
afterEach(() => vi.unstubAllGlobals());

describe("blog index published-list snapshot", () => {
  it.each(["uz", "ru", "en"] as const)("renders %s cards and metadata with only the list request", async (locale) => {
    const mock = api([summary("road-school", ["uz", "ru", "en"], { title_uz: "UZ road & school", title_ru: "RU road & school", title_en: "EN road & school" })]);
    const html = await render(locale);
    expect(html).toContain(`${locale.toUpperCase()} road &amp; school`);
    expect(html).toContain(`href="${locale === "uz" ? "" : "/" + locale}/blog/road-school"`);
    expect(mock.paths).toEqual(["/blog-posts"]);
    mock.paths.length = 0;
    expect((await generateMetadata(params(locale))).robots).toBeUndefined();
    expect(mock.paths).toEqual(["/blog-posts"]);
  });

  it("omits noncanonical slugs without requesting details or advertising routes", async () => {
    const invalid = [".", "..", "road & school", "road/school", "Road-School", "x".repeat(121),
      "road--school", "-road", "road-", "road_school", "road%2Fschool", "road\n", "o‘quvchi"];
    const longValid = "x".repeat(120);
    const mock = api([...invalid.map(slug => summary(slug, ["uz"])), summary(longValid, ["uz"])]);
    const html = await render();
    expect(html.match(/class="blog-index-number"/g)).toHaveLength(1);
    expect(html).toContain(`href="/blog/${longValid}"`);
    expect(mock.paths).toEqual(["/blog-posts"]);
    api(invalid.map(slug => summary(slug, ["uz"])));
    expect((await generateMetadata(params())).robots).toEqual({ index: false, follow: true });
  });

  it("treats valid empty availability as authoritative, without detail fallback", async () => {
    const mock = api([summary("hidden-language", [], { published_at: "invalid" })], { "hidden-language": detail("hidden-language") });
    const html = await render();
    expect(html).not.toContain("UZ hidden-language");
    expect(mock.paths).toEqual(["/blog-posts"]);
    expect((await generateMetadata(params())).robots).toEqual({ index: false, follow: true });
  });

  it("keeps valid snapshot order and uses fresh detail fields for legacy or malformed rows", async () => {
    const legacy = summary("legacy", undefined, { title_uz: "outdated list title" });
    const malformed = summary("malformed", ["en", "uz"], { title_uz: "wrong order" });
    const invalidDate = summary("wrong-date", ["uz"], { published_at: "not a date" });
    const blankTitle = summary("blank-title", ["uz"], { title_uz: "  " });
    const mock = api([
      summary("first", ["uz"]), legacy, malformed, invalidDate, blankTitle,
      summary("draft", ["uz"], { status: "draft" }), summary("last", ["uz"]),
      summary("duplicates", ["uz", "uz"]), summary("unknown", ["zz"]),
    ], {
      legacy: detail("legacy", { title_uz: "fresh detail title" }),
      malformed: detail("malformed"),
      "wrong-date": detail("wrong-date"),
      "blank-title": detail("blank-title"),
      draft: detail("draft", { status: "draft" }),
      duplicates: detail("duplicates"), unknown: detail("unknown"),
    });
    const html = await render();
    for (const title of ["UZ first", "fresh detail title", "UZ malformed", "UZ wrong-date", "UZ blank-title", "UZ last", "UZ duplicates", "UZ unknown"]) {
      expect(html).toContain(title);
    }
    expect(html).not.toContain("outdated list title");
    expect(html).not.toContain("UZ draft");
    expect(html.indexOf("UZ first")).toBeLessThan(html.indexOf("fresh detail title"));
    expect(html.indexOf("fresh detail title")).toBeLessThan(html.indexOf("UZ last"));
    expect(mock.paths).not.toContain("/blog-posts/first");
    expect(mock.paths).not.toContain("/blog-posts/last");
    expect(mock.peak()).toBeLessThanOrEqual(5);
  });

  it("keeps valid list snapshot even when detail is missing, but does not change strict consumers", async () => {
    const mock = api([summary("stale", ["uz"])], { stale: 404 });
    const html = await render();
    expect(html).toContain("UZ stale");
    expect(mock.paths).toEqual(["/blog-posts"]);
    expect((await generateMetadata(params())).robots).toBeUndefined();
    expect((await generateMetadata(params("ru"))).robots).toEqual({ index: false, follow: true });
    expect((await sitemap()).map((entry) => entry.url)).not.toContain("https://automaktab.uz/blog/stale");
    expect(await generateStaticParams()).toEqual([]);
    expect(await (await feed()).text()).not.toContain("UZ stale");
    await expect(articleMetadata({ params: Promise.resolve({ locale: "uz", slug: "stale" }) })).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(mock.paths.filter((path) => path === "/blog-posts/stale")).toHaveLength(4);
  });

  it("fails closed for legacy 404, 503 and dropped details, preserving valid cards", async () => {
    const mock = api([
      summary("good", ["uz"]),
      summary("missing", null), summary("busy", "uz"), summary("dropped", [1]),
      summary("invalid-detail", undefined), { slug: 12 },
    ], { missing: 404, busy: 503, dropped: new TypeError("connection dropped"),
      "invalid-detail": detail("invalid-detail", { published_at: "invalid" }) });
    const html = await render();
    expect(html).toContain("UZ good");
    for (const slug of ["missing", "busy", "dropped", "invalid-detail"]) expect(html).not.toContain(`href="/blog/${slug}"`);
    expect(mock.paths).toEqual(["/blog-posts", "/blog-posts/missing", "/blog-posts/busy", "/blog-posts/dropped", "/blog-posts/invalid-detail"]);
  });

  it("retains the 100-card ceiling and five-detail concurrency bound", async () => {
    const posts = Array.from({ length: 101 }, (_, i) => summary(`p${i}`, i % 2 === 0 ? ["uz"] : undefined));
    const details = Object.fromEntries(posts.slice(0, 100).map((_, i) => [`p${i}`, detail(`p${i}`)]));
    const mock = api(posts, details);
    const html = await render();
    expect(html.match(/class="blog-index-number"/g)).toHaveLength(100);
    expect(mock.paths).toHaveLength(51);
    expect(mock.peak()).toBeLessThanOrEqual(5);
    expect(html).not.toContain('href="/blog/p100"');
  });
});
