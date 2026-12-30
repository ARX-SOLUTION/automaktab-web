import { expect, test } from "@playwright/test";
import { contentUz } from "../../src/content/uz";
import { contentRu } from "../../src/content/ru";
import { contentEn } from "../../src/content/en";

for (const [path, formCopy] of [
  ["/", contentUz.pricing.form], ["/ru", contentRu.pricing.form], ["/en", contentEn.pricing.form],
] as const) {
  test(`${path} retains details and distinguishes validation from uncertain receipt`, async ({ page }) => {
    let submits = 0;
    // The form submission is always intercepted. No external requests or real sends.
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.hostname !== "127.0.0.1") return route.abort();
      return route.continue();
    });
    await page.route("**/api/lead", async (route) => {
      if (route.request().method() !== "POST") return route.abort();
      submits++;
      const status = submits === 1 ? 400 : 502;
      const json = submits === 1 ? { errors: { phone: "invalid synthetic field" } } : { ok: false, code: "delivery_unknown" };
      await route.fulfill({ status, json });
    });
    await page.goto(path);
    const form = page.locator("form").filter({ has: page.locator("#lead-name") });
    await form.locator("#lead-name").fill("Synthetic Student");
    await form.locator("#lead-phone").fill("901234567");
    await form.locator("#lead-school").fill("Synthetic School");
    await form.locator('input[type="checkbox"]').check();
    await form.locator('button[type="submit"]').click();
    await expect(form.getByRole("alert")).toHaveText(formCopy.validationRejected);
    await expect(form.locator("#lead-name")).toHaveValue("Synthetic Student");
    await expect(form.locator("#lead-school")).toHaveValue("Synthetic School");
    expect(submits).toBe(1);
    await form.locator('button[type="submit"]').click();
    await expect(form.getByRole("alert")).toHaveText(formCopy.networkError);
    await expect(form.locator("#lead-name")).toHaveValue("Synthetic Student");
    expect(submits).toBe(2);
  });
}
