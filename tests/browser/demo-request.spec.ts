import { expect, test, type Page } from "@playwright/test";
import { contentEn } from "../../src/content/en";

const requests: unknown[] = [];
const { fields } = contentEn.pricing.form;

test.beforeEach(async ({ page }) => {
  requests.splice(0);
  // Intercept the active form endpoint before navigation; tests never send real leads.
  await page.route("**/api/lead", async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
  });
});

async function openForm(page: Page) {
  await page.goto("/en#tariflar");
  await expect(page.locator("#lead-name")).toBeInViewport();
  return page.locator("#tariflar");
}

test("submits the trial form to the active lead endpoint with pending and success states", async ({ page }) => {
  const form = await openForm(page);
  await form.getByLabel(fields.name.label, { exact: true }).fill("Demo Director");
  await form.getByLabel(fields.phone.label, { exact: true }).fill("+998 90 000 00 00");
  await form.getByLabel(fields.school.label, { exact: true }).fill("Sample Driving School");
  await form.getByRole("checkbox").check();

  let releaseResponse!: () => void;
  const responseReady = new Promise<void>((resolve) => { releaseResponse = resolve; });
  await page.route("**/api/lead", async (route) => {
    await responseReady;
    await route.fallback();
  });
  const submission = page.waitForRequest((request) => request.url().endsWith("/api/lead"));
  const submit = form.locator('button[type="submit"]');
  await submit.click();
  const captured = await submission;
  await expect(submit).toBeDisabled();
  await expect(submit).toContainText(contentEn.pricing.form.submitting);
  expect(captured.method()).toBe("POST");
  expect(captured.postDataJSON()).toEqual({
    name: "Demo Director",
    phone: "+998 90 000 00 00",
    school: "Sample Driving School",
    consent: true,
    company_website: "",
    page_url: expect.stringMatching(/\/en(?:#tariflar)?$/),
    submitted_at: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
  });
  releaseResponse();
  await expect(form.getByRole("status")).toContainText(contentEn.pricing.form.success.title);
  await expect(form.locator("form")).toHaveCount(0);
  expect(requests).toHaveLength(1);
});

test("shows required-field errors without sending a lead", async ({ page }) => {
  const form = await openForm(page);
  await form.locator('button[type="submit"]').click();
  await expect(form.locator(".field-error")).toHaveCount(4);
  await expect(form.getByLabel(fields.name.label, { exact: true })).toBeFocused();
  expect(requests).toHaveLength(0);
});

test("keeps trial details available after a failed submission", async ({ page }) => {
  await page.route("**/api/lead", (route) => route.fulfill({
    status: 200, contentType: "application/json", body: '{"error":"test failure"}',
  }));
  const form = await openForm(page);
  await form.getByLabel(fields.name.label, { exact: true }).fill("Demo Director");
  await form.getByLabel(fields.phone.label, { exact: true }).fill("+998 90 000 00 00");
  await form.getByLabel(fields.school.label, { exact: true }).fill("Sample Driving School");
  await form.getByRole("checkbox").check();
  await form.locator('button[type="submit"]').click();
  await expect(form.getByRole("alert")).toHaveText(contentEn.pricing.form.networkError);
  await expect(form.getByLabel(fields.name.label, { exact: true })).toHaveValue("Demo Director");
  await expect(form.locator('button[type="submit"]')).toBeEnabled();
});

test("guards duplicate submit, preserves rejected details and counts only a confirmed retry", async ({ page }) => {
  const form = await openForm(page);
  await form.getByLabel(fields.name.label, { exact: true }).fill("Synthetic Director");
  await form.getByLabel(fields.phone.label, { exact: true }).fill("+998 90 000 00 00");
  await form.getByLabel(fields.school.label, { exact: true }).fill("Synthetic School");
  await form.getByRole("checkbox").check();
  await page.evaluate(() => {
    const events: unknown[] = [];
    (window as unknown as Window & { acceptedEvents: unknown[] }).acceptedEvents = events;
    window.umami = { track: (name, data) => { events.push({ name, data }); } };
  });
  let attempts = 0;
  let release!: () => void;
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/api/lead", async (route) => {
    attempts += 1;
    if (attempts === 1) {
      await held;
      await route.fulfill({ status: 503, json: { ok: false, code: "delivery_unavailable" } });
    } else {
      await route.fulfill({ status: 200, json: { ok: true } });
    }
  });
  await form.locator("form").evaluate((element) => {
    element.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    element.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  await expect(form.locator('button[type="submit"]')).toBeDisabled();
  await expect.poll(() => attempts).toBe(1);
  release();
  await expect(form.getByRole("alert")).toHaveText(contentEn.pricing.form.networkError);
  await expect(form.getByLabel(fields.name.label, { exact: true })).toHaveValue("Synthetic Director");
  await expect(form.getByLabel(fields.phone.label, { exact: true })).toHaveValue("+998 90 000 00 00");
  expect(await page.evaluate(() => (window as unknown as Window & { acceptedEvents: unknown[] }).acceptedEvents)).toEqual([]);
  await form.locator('button[type="submit"]').click();
  await expect(form.getByRole("status")).toContainText(contentEn.pricing.form.success.title);
  expect(attempts).toBe(2);
  expect(await page.evaluate(() => (window as unknown as Window & { acceptedEvents: unknown[] }).acceptedEvents)).toEqual([{ name: "intro_submit", data: { locale: "en" } }]);
});

test("a stalled lead request times out without clearing the form or recording success", async ({ page }) => {
  test.setTimeout(25_000);
  const form = await openForm(page);
  await form.getByLabel(fields.name.label, { exact: true }).fill("Synthetic Director");
  await form.getByLabel(fields.phone.label, { exact: true }).fill("+998 90 000 00 00");
  await form.getByLabel(fields.school.label, { exact: true }).fill("Synthetic School");
  await form.getByRole("checkbox").check();
  await page.evaluate(() => {
    const events: unknown[] = [];
    (window as unknown as Window & { acceptedEvents: unknown[] }).acceptedEvents = events;
    window.umami = { track: (name, data) => { events.push({ name, data }); } };
  });
  await page.route("**/api/lead", () => { /* Deliberately leave the synthetic transport unresolved. */ });
  await form.locator('button[type="submit"]').click();
  await expect(form.getByRole("alert")).toHaveText(contentEn.pricing.form.networkError, { timeout: 15_000 });
  await expect(form.getByLabel(fields.name.label, { exact: true })).toHaveValue("Synthetic Director");
  await expect(form.getByLabel(fields.phone.label, { exact: true })).toHaveValue("+998 90 000 00 00");
  await expect(form.locator('button[type="submit"]')).toBeEnabled();
  await expect(form.getByRole("status")).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as Window & { acceptedEvents: unknown[] }).acceptedEvents)).toEqual([]);
});

test("opens the self-service demo from the tracked primary link", async ({ page }) => {
  await page.route("https://app.automaktab.uz/**", (route) => route.fulfill({
    status: 200, contentType: "text/html", body: "<!doctype html><title>Demo login stub</title>",
  }));
  await page.goto("/en");
  const demo = page.locator('main a[href*="utm_content=hero_lane"]');
  await expect(demo).toHaveAttribute("href", "https://app.automaktab.uz/login?demo=1&utm_source=site&utm_content=hero_lane");
  const analytics = page.evaluate(() => new Promise((resolve) => {
    window.addEventListener("automaktab_analytics", (event) => resolve((event as CustomEvent).detail), { once: true });
  }));
  await demo.click();
  expect(await analytics).toMatchObject({ event: "cta_demo_click", params: { locale: "en" } });
  await expect(page).toHaveURL("https://app.automaktab.uz/login?demo=1&utm_source=site&utm_content=hero_lane");
  expect(requests).toHaveLength(0);
});
