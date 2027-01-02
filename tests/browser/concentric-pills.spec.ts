import { expect, test, type Locator } from "@playwright/test";

async function geometry(tag: Locator) {
  return tag.evaluate((node) => {
    const style = getComputedStyle(node);
    const box = node.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(node.querySelector("a") ?? node);
    const lines = [...range.getClientRects()];
    const list = node.parentElement!.getBoundingClientRect();
    return {
      height: box.height,
      radius: Math.min(parseFloat(style.borderTopLeftRadius), box.height / 2, box.width / 2),
      verticalRadius: (() => {
        const [horizontal, vertical = horizontal] = style.borderTopLeftRadius.split(" ");
        const pixels = vertical.endsWith("%") ? box.height * parseFloat(vertical) / 100 : parseFloat(vertical);
        return Math.min(pixels, box.height / 2);
      })(),
      start: parseFloat(style.paddingInlineStart),
      end: parseFloat(style.paddingInlineEnd),
      normalPadding: parseFloat(getComputedStyle(document.documentElement).fontSize),
      fits: box.left >= list.left - 1 && box.right <= list.right + 1 &&
        lines.every(line => line.left >= box.left - 1 && line.right <= box.right + 1),
      lineCount: lines.length,
    };
  });
}

for (const path of ["", "/ru", "/en"]) {
  test(`related links use concentric pill padding at every screen size (${path || "uz"})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto(`${path}/features/payments-and-debt`);
    const tags = page.locator(".article-tags li");
    expect(await tags.count()).toBeGreaterThan(0);
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(() => document.fonts.ready);
      for (const tag of await tags.all()) {
        const g = await geometry(tag);
        expect(g.fits).toBe(true);
        expect(g.start).toBeCloseTo(g.normalPadding + 0.21 * g.radius, 1);
        expect(g.end).toBeCloseTo(g.start, 1);
        if (g.lineCount === 1) expect(g.radius).toBeCloseTo(g.height / 2, 1);
        await expect(tag.locator("a")).toBeVisible();
      }
    }
  });
}

test("text-only chips re-center when enlarged and wrap without clipping", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/en/features/payments-and-debt");
  // The same .article-tags li markup is used for the noninteractive tags on blog articles.
  const tags = page.locator(".article-tags");
  await tags.evaluate((list) => {
    const tag = document.createElement("li");
    tag.className = "glass glass-inset";
    tag.textContent = "Tag";
    tag.setAttribute("dir", "rtl");
    list.replaceChildren(tag);
  });
  const plain = tags.locator("li").last();
  const original = await geometry(plain);
  expect(original.start).toBeCloseTo(original.normalPadding + 0.21 * (original.height / 2), 1);

  await page.locator("html").evaluate((html) => { html.style.fontSize = "48px"; });
  const enlarged = await geometry(plain);
  expect(enlarged.height).toBeGreaterThan(original.height);
  expect(enlarged.radius).toBeCloseTo(enlarged.height / 2, 1);
  expect(enlarged.start).toBeCloseTo(enlarged.normalPadding + 0.21 * enlarged.radius, 1);

  await plain.evaluate((element) => { element.textContent = "A".repeat(120); });
  const wrapped = await geometry(plain);
  expect(wrapped.fits).toBe(true);
  expect(wrapped.verticalRadius).toBeCloseTo(wrapped.height / 2, 1);
  expect(wrapped.start).toBeCloseTo(wrapped.normalPadding + 0.21 * wrapped.radius, 1);
  expect(wrapped.end).toBeCloseTo(wrapped.start, 1);
});
