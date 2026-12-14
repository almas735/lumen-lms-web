import { test, expect } from "@playwright/test";

test("the home page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Welcome to Lumen LMS" })).toBeVisible();
});

test("a page that does not exist shows the custom 404", async ({ page }) => {
  await page.goto("/this-page-does-not-exist");
  await expect(page.getByRole("heading", { name: "We could not find that page" })).toBeVisible();
});
