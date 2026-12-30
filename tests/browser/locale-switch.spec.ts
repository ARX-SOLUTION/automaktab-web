import { expect, test, type Page } from "@playwright/test";
import { contentEn } from "../../src/content/en";
import { contentRu } from "../../src/content/ru";
import { contentUz } from "../../src/content/uz";

const SCREENS = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
const REPAIR_ANSWER = 3 * 110 + 80;
const TOUR = [
  { code: "RU", lang: "ru", path: "/ru", content: contentRu },
  { code: "EN", lang: "en", path: "/en", content: contentEn },
  { code: "UZ", lang: "uz", path: "/", content: contentUz },
];

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  return errors;
}

/** A value on `window` lives until the browser loads a new document. */
async function markDocument(page: Page) {
  await page.evaluate(() => { (window as unknown as { sameDocument: boolean }).sameDocument = true; });
}

function isSameDocument(page: Page) {
  return page.evaluate(() => (window as unknown as { sameDocument?: boolean }).sameDocument === true);
}

async function switchTo(page: Page, code: string) {
  const menu = page.locator(".site-header-menu");
  if (await menu.isVisible()) {
    await menu.locator("summary").click();
    await menu.getByRole("link", { name: new RegExp(`^${code} `) }).click();
    return;
  }
  await page.locator(".site-header-languages").getByRole("link", { name: new RegExp(`^${code} `) }).click();
}

function seenQuestions(page: Page) {
  return page.locator(".act:not(.act-end)").evaluateAll((acts) => acts
    .filter((act) => Number(getComputedStyle(act).opacity) > 0.05)
    .map((act) => act.querySelector(".ask")!.textContent));
}

for (const screen of SCREENS) {
  test(`the home page changes language in place and keeps the question at ${screen.width}px`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize(screen);
    await page.goto("/?utm_source=test");
    await expect(page.locator(".qs")).toHaveClass(/held/);
    await page.locator(".qs").evaluate((section, mark) => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + (section.clientHeight - innerHeight) * mark / 800, behavior: "instant" });
    }, REPAIR_ANSWER);
    await expect.poll(() => seenQuestions(page)).toEqual([contentUz.questions.repair.ask]);
    await markDocument(page);
    const canvases = await page.locator("main canvas").count();

    for (const { code, lang, path, content } of TOUR) {
      await switchTo(page, code);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page).toHaveURL((url) => url.pathname === path && url.search === "?utm_source=test");
      await expect.poll(() => seenQuestions(page), code).toEqual([content.questions.repair.ask]);
      await expect(page.locator(".act").nth(3).locator(".proof")).toHaveCSS("opacity", "1", { timeout: 4000 });
      expect(await isSameDocument(page), `${code} reloaded the page`).toBe(true);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://automaktab.uz${path === "/" ? "" : path}`);
      await expect(page.locator("main canvas")).toHaveCount(canvases);
      await expect(page.locator("main")).not.toHaveAttribute("inert");
      await expect(page.locator(".site-header-menu")).not.toHaveAttribute("open");
    }

    await page.goBack();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("h1")).toBeAttached();
    expect(errors).toEqual([]);
  });
}

for (const screen of SCREENS) {
  test(`the page never moves under a reader who changes language further down at ${screen.width}px`, async ({ page }) => {
    await page.setViewportSize(screen);
    await page.goto("/");
    await expect(page.locator(".qs")).toHaveClass(/held/);
    await page.evaluate(() => {
      const section = document.querySelector("#tariflar")!;
      window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY + 150, behavior: "instant" });
    });
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      const seen = new Set<number>();
      Object.assign(window, { seen });
      function look() {
        seen.add(Math.round(document.querySelector("#tariflar")!.getBoundingClientRect().top));
        requestAnimationFrame(look);
      }
      look();
    });
    await switchTo(page, "RU");
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => [...(window as unknown as { seen: Set<number> }).seen])).toEqual([-150]);
  });
}

test("inner pages change language in place and keep the query and the section", async ({ page }) => {
  await page.goto("/pricing?ref=a#main-content");
  await markDocument(page);
  for (const [code, path] of [["EN", "/en/pricing"], ["UZ", "/pricing"], ["RU", "/ru/pricing"]]) {
    await switchTo(page, code);
    await expect(page).toHaveURL(new RegExp(`:\\d+${path}\\?ref=a#main-content$`));
    await expect(page.locator("html")).toHaveAttribute("lang", code.toLowerCase());
  }
  await page.locator(".footer-languages").getByRole("link", { name: /^UZ / }).click();
  await expect(page).toHaveURL(/:\d+\/pricing\?ref=a#main-content$/);
  expect(await isSameDocument(page)).toBe(true);
});

test("a language link still opens in a new tab with a modifier key", async ({ page, context }) => {
  await page.goto("/pricing?ref=a");
  const opened = context.waitForEvent("page");
  await page.locator(".site-header-languages").getByRole("link", { name: /^RU / }).click({ modifiers: ["ControlOrMeta"] });
  await expect(await opened).toHaveURL(/\/ru\/pricing\?ref=a$/);
  await expect(page).toHaveURL(/:\d+\/pricing\?ref=a$/);
});

test("Uzbek addresses stay unprefixed and never loop", async ({ request }) => {
  for (const [from, to] of [["/uz", "/"], ["/uz/pricing", "/pricing"], ["/uz/blog", "/blog"]]) {
    const moved = await request.get(from, { maxRedirects: 0 });
    expect(moved.status(), from).toBe(308);
    expect(moved.headers().location, from).toBe(to);
    expect((await request.get(to, { maxRedirects: 0 })).status(), to).toBe(200);
  }
  expect((await request.get("/yoq-sahifa", { maxRedirects: 0 })).status()).toBe(404);
});
