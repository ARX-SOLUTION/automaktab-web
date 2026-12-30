import { expect, test, type Page } from "@playwright/test";
import { contentEn } from "../../src/content/en";
import { contentRu } from "../../src/content/ru";
import { contentUz } from "../../src/content/uz";

const HOMES = [
  { path: "/", content: contentUz },
  { path: "/ru", content: contentRu },
  { path: "/en", content: contentEn },
];
const SCREENS = [
  { width: 390, height: 664 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1366, height: 650 },
  { width: 1440, height: 900 },
];

function asksOf(content: typeof contentUz) {
  const { debt, car, fuel, repair, driving, ads, audit } = content.questions;
  return [debt, car, fuel, repair, driving, ads, audit].map((question) => question.ask);
}

/** Collects page errors and console errors from the first request on. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  return errors;
}

/** Scrolls to a hundredth of a screen inside the pinned questions; one question takes 110, its answer starts at 45. */
async function scrollToMark(page: Page, mark: number) {
  await page.locator(".qs").evaluate((section, at) => {
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (section.clientHeight - innerHeight) * at / 800, behavior: "instant" });
  }, mark);
}

/** The questions a reader can see at this moment. */
function seenQuestions(page: Page) {
  return page.locator(".act:not(.act-end)").evaluateAll((acts) => acts
    .filter((act) => Number(getComputedStyle(act).opacity) > 0.05)
    .map((act) => act.querySelector(".ask")!.textContent));
}

for (const { path, content } of HOMES) {
  test(`${path} pins one question to a screen on every common screen`, async ({ page }) => {
    const errors = watchErrors(page);
    for (const screen of SCREENS) {
      await page.setViewportSize(screen);
      await page.goto(path);
      await expect(page.locator(".qs"), `${screen.width}x${screen.height}`).toHaveClass(/held/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    expect(errors).toEqual([]);
    expect(asksOf(content)).toHaveLength(7);
  });
}

test("a reload in the middle shows only the question that was open", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".qs")).toHaveClass(/held/);
  await scrollToMark(page, 3 * 110 + 80);
  await expect.poll(() => seenQuestions(page)).toEqual([contentUz.questions.repair.ask]);
  await page.reload();
  await expect.poll(() => seenQuestions(page)).toEqual([contentUz.questions.repair.ask]);
});

for (const screen of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`scrolling asks, answers and moves on in order at ${screen.width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(screen);
    await page.goto("/");
    await expect(page.locator(".qs")).toHaveClass(/held/);
    const asks = asksOf(contentUz);
    for (const [index, ask] of asks.entries()) {
      const act = page.locator(".act").nth(index);
      await scrollToMark(page, index * 110 + 20);
      await expect.poll(() => seenQuestions(page)).toEqual([ask]);
      await expect(act.locator(".reply")).toHaveCSS("opacity", "1", { timeout: 4000 });
      await expect(act.locator(".proof")).toHaveCSS("opacity", "0");
      await expect(act.locator(".proof")).toHaveCSS("pointer-events", "none");
      await scrollToMark(page, index * 110 + 80);
      await expect(act.locator(".proof")).toHaveCSS("opacity", "1", { timeout: 4000 });
      expect(await seenQuestions(page)).toEqual([ask]);
      await expect(page.locator('.rail [aria-current="step"]')).toHaveCount(1);
    }
    await scrollToMark(page, 799);
    await expect.poll(() => seenQuestions(page)).toEqual([]);
    await expect(page.locator(".act-end")).toHaveCSS("opacity", "1");
  });
}

test("a hard flick never shows two questions at once", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".qs")).toHaveClass(/held/);
  await scrollToMark(page, 5);
  await page.evaluate(() => {
    const store = window as unknown as { most: number; watching: boolean };
    store.most = 0;
    store.watching = true;
    const look = () => {
      const seen = [...document.querySelectorAll(".act")].filter((act) => Number(getComputedStyle(act).opacity) > 0.05);
      store.most = Math.max(store.most, seen.length);
      if (store.watching) requestAnimationFrame(look);
    };
    look();
  });
  await page.mouse.move(700, 450);
  for (let turn = 0; turn < 12; turn += 1) await page.mouse.wheel(0, 400);
  await page.waitForTimeout(800);
  for (let turn = 0; turn < 12; turn += 1) await page.mouse.wheel(0, -400);
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => (window as unknown as { most: number }).most)).toBe(1);
});

test("a keyboard visitor is taken to the question they tab into", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en");
  await expect(page.locator(".qs")).toHaveClass(/held/);
  const call = page.getByRole("button", { name: contentEn.questions.ads.call.button });
  await call.evaluate((button) => button.focus({ preventScroll: true }));
  await expect(page.locator(".act").nth(5)).toHaveClass(/\bon\b/);
  await expect(page.locator(".act").nth(5).locator(".proof")).toHaveCSS("opacity", "1", { timeout: 4000 });
  await expect(call).toBeInViewport();

  // The first question's chat hides its window too: tabbing in from above must open the window, not leave focus unseen.
  await scrollToMark(page, 20);
  await expect(page.locator(".act").first()).toHaveClass(/\bon\b/);
  await page.locator(".act .mini").first().evaluate((button) => (button as HTMLElement).focus({ preventScroll: true }));
  await expect(page.locator(".act").first().locator(".proof")).toHaveCSS("opacity", "1", { timeout: 4000 });
});

test("screen readers reach every question while one is on screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en");
  await expect(page.locator(".qs")).toHaveClass(/held/);
  for (const ask of asksOf(contentEn)) await expect(page.getByRole("heading", { name: ask, exact: true })).toHaveCount(1);
});

for (const { path, id } of [{ path: "/#savollar", id: "savollar" }, { path: "/ru#tariflar", id: "tariflar" }]) {
  test(`a shared link to ${path} lands on its section below the header`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    await expect(page.locator(".stage")).toHaveClass(/has-grains/);
    const gap = () => page.evaluate((target) => {
      const heading = document.querySelector(`#${target} h2`)!.getBoundingClientRect().top;
      const header = document.querySelector(".site-header-pill")!.getBoundingClientRect().bottom;
      return heading - header;
    }, id);
    await expect.poll(gap).toBeGreaterThanOrEqual(0);
    await expect.poll(gap).toBeLessThan(200);
  });
}

for (const { width, million } of [{ width: 390, million: true }, { width: 768, million: false }, { width: 1440, million: false }]) {
  test(`the drawn total and its caption name the same sum at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/ru");
    await page.locator(".stage").scrollIntoViewIfNeeded();
    await expect(page.locator(".stage")).toHaveClass(/has-grains/);
    const word = page.locator(".cap span");
    await expect.poll(() => word.evaluate((span) => getComputedStyle(span).display !== "none")).toBe(million);
  });
}

test("a saved record changes its four rows, stays on the page and is announced", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => { if (request.method() !== "GET") sent.push(request.url()); });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const flow = page.locator(".flow");
  const values = () => flow.locator(".flow-rows b").allTextContents();
  for (const record of contentEn.stage.records) {
    const tab = flow.getByRole("button", { name: record.tab, exact: true });
    await tab.click();
    await expect(tab).toHaveAttribute("aria-pressed", "true");
    await expect.poll(values).toEqual(record.rows.map(([, , after]) => after));
    await expect(flow.locator(".flow-rows li > span")).toHaveText(record.rows.map(([label]) => label));
  }
  await expect(flow.locator(".flow-rows")).toHaveAttribute("aria-live", "polite");
  expect(sent.filter((url) => /\/api\/|app\.automaktab\.uz/.test(url))).toEqual([]);
});

test("each payment takes its student off the debt list and lowers the headline", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ru");
  const window = page.locator(".sc-qarz");
  const { debt } = contentRu.questions;
  await expect(window.locator(".answer")).toHaveText("5 человек. 5 400 000 сум.");
  const left = ["4 человека. 4 100 000 сум.", "3 человека. 2 950 000 сум.", "2 человека. 1 900 000 сум.", "1 человек. 900 000 сум.", debt.allPaid];
  for (const [index, debtor] of debt.debtors.entries()) {
    await window.getByRole("button", { name: `${debtor.name}: ${debt.paidButton}` }).click();
    await expect(window.locator(".answer")).toHaveText(left[index]);
  }
});

test("turning on reduced motion releases every scene and leaves nothing hidden", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".qs")).toHaveClass(/held/);
  await scrollToMark(page, 130);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".qs")).not.toHaveClass(/held/);
  await expect(page.locator(".stage")).not.toHaveClass(/has-grains/);
  await expect.poll(() => seenQuestions(page)).toEqual(asksOf(contentUz));
  for (const part of await page.locator(".act .proof, .act .reply, #pricing-heading, .panel, .faq").all()) {
    await expect(part).toHaveCSS("opacity", "1");
    await expect(part).toHaveCSS("transform", "none");
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const { path, content } of HOMES) {
    test(`${path} still tells the whole story`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      await expect(page.locator(".act .ask")).toHaveText(asksOf(content));
      for (const part of await page.locator(".act .ask, .act .reply, .act .answer, .act .note, .stage-static .frag, .flow-rows li, .stage .h2, .panel").all()) {
        await expect(part).toBeVisible();
        await expect(part).toHaveCSS("opacity", "1");
      }
      await expect(page.locator("#savollar details")).toHaveCount(8);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
});
