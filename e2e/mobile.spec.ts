import { test, expect } from "@playwright/test";
import { API_URL, loginAs, signUpAs } from "./helpers";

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

test("the admin users table scrolls inside its own box and the Delete button is reachable", async ({ page }) => {
  await loginAs(page, "admin@lumen.dev");
  await page.goto("/admin/users");
  const firstDelete = page.getByRole("button", { name: "Delete" }).first();
  await expect(firstDelete).toBeVisible();
  await firstDelete.scrollIntoViewIfNeeded();
  const box = await firstDelete.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
  const overflow = await page.evaluate(function () { return document.documentElement.scrollWidth - window.innerWidth; });
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the course builder's Add boxes fit a phone screen", async ({ page }) => {
  await signUpAs(page, "Instructor");
  const created = await page.request.post(API_URL + "/api/courses", {
    data: { title: "Phone builder check", summary: "A course for a phone-width test", description: "Long enough to be valid.", level: "BEGINNER" },
  });
  const courseId = (await created.json()).course.id;
  await page.request.post(API_URL + "/api/courses/" + courseId + "/modules", { data: { title: "Basics" } });
  await page.goto("/instructor/courses/" + courseId + "/builder");
  for (const name of ["Add module", "Add lesson"]) {
    const button = page.getByRole("button", { name: name }).first();
    await expect(button).toBeVisible();
    const box = await button.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x + box!.width, name + " button is off screen").toBeLessThanOrEqual(375);
  }
  const overflow = await page.evaluate(function () { return document.documentElement.scrollWidth - window.innerWidth; });
  expect(overflow).toBeLessThanOrEqual(0);
});
