import { test, expect, Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Runs axe on the page that is open now and fails on any critical problem.
// Serious problems are printed so they are not forgotten, but they do not fail the run.
async function expectNoCriticalProblems(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const serious = results.violations.filter(function (v) { return v.impact === "serious"; });
  if (serious.length > 0) {
    console.log("Serious problems (not failing):", serious.map(function (v) { return v.id; }).join(", "));
  }
  const critical = results.violations.filter(function (v) { return v.impact === "critical"; });
  expect(critical.map(function (v) { return v.id + ": " + v.help; })).toEqual([]);
}

const publicPages = [
  { name: "home", path: "/" },
  { name: "login", path: "/login" },
  { name: "register", path: "/register" },
  { name: "catalog", path: "/courses" },
];

for (const p of publicPages) {
  test("no critical accessibility problems on the " + p.name + " page", async ({ page }) => {
    await page.goto(p.path);
    await page.waitForLoadState("networkidle");
    await expectNoCriticalProblems(page);
  });
}

test("no critical accessibility problems on a course detail page", async ({ page }) => {
  await page.goto("/courses");
  await page.locator("a[href^='/courses/']").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expectNoCriticalProblems(page);
});
