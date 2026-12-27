import { test, expect } from "@playwright/test";
import { signUpAs } from "./helpers";

test.use({ viewport: { width: 375, height: 800 } });

test("the notification panel fits inside a phone screen", async ({ page }) => {
  await signUpAs(page, "Student");
  await page.getByRole("button", { name: /notification/i }).click();
  const panel = page.locator("#notification-panel");
  await expect(panel).toBeVisible();
  const box = await panel.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
});

test("public pages are not wider than a phone screen", async ({ page }) => {
  for (const path of ["/", "/login", "/register", "/courses"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(function () { return document.documentElement.scrollWidth - window.innerWidth; });
    expect(overflow, path + " scrolls sideways").toBeLessThanOrEqual(0);
  }
});
