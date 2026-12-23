import { test, expect } from "@playwright/test";
import { signUpAs } from "./helpers";

test("opening a lesson that does not exist shows a clear message, not an endless Loading", async ({ page }) => {
  await signUpAs(page, "Student");
  await page.goto("/learn/no-such-course/00000000-0000-4000-8000-000000000000");
  await expect(page.getByRole("heading", { name: "We could not open this lesson" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to My Learning" })).toBeVisible();
});
