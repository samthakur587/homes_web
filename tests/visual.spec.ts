import { test, expect } from "@playwright/test";

const routes = ["/", "/gallery", "/story", "/privacy"];

for (const route of routes) {
  test(`renders ${route}`, async ({ page }, info) => {
    await page.goto(route);
    await expect(page.getByRole("heading").first()).toBeVisible();
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/[А-Яа-яЁё]/);
    await page.screenshot({
      path: `test-results/${info.project.name}-${route === "/" ? "home" : route.slice(1)}.png`,
      fullPage: true,
    });
  });
}

test("home says the service in English", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Tailoring made/i })).toBeVisible();
  await expect(page.getByText("NOW SERVING BENGALURU").first()).toBeAttached();
  await expect(page.getByRole("link", { name: "Book a pickup" })).toBeVisible();
});
