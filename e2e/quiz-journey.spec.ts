import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { createPublishedCourse, signUpAs } from "./helpers";

test("a student takes a quiz, fails it, retakes it and passes", async ({ page }) => {
  const title = "E2E Quiz Course " + randomUUID().slice(0, 8);
  await createPublishedCourse(title, { quiz: true });
  await signUpAs(page, "Student");

  // Enroll and open the lesson that has the quiz.
  await page.goto("/courses");
  await page.getByLabel("Search courses").fill(title);
  await page.getByRole("link", { name: title }).click();
  await page.locator("a, button", { hasText: /^Enroll$/ }).first().click();
  await expect(page.getByText("You are enrolled.")).toBeVisible();
  await page.locator("a, button", { hasText: "Continue learning" }).first().click();
  await page.getByRole("link", { name: "Take quiz" }).click();

  // Wrong answers fail.
  await page.getByLabel("wrong 1", { exact: true }).check();
  await page.getByLabel("wrong 2", { exact: true }).check();
  await page.getByRole("button", { name: "Submit quiz" }).click();
  await expect(page.getByText("Not quite yet")).toBeVisible();

  // Retake with the right answers.
  await page.getByRole("button", { name: "Retake quiz" }).click();
  await page.getByLabel("right 1", { exact: true }).check();
  await page.getByLabel("right 2", { exact: true }).check();
  await page.getByRole("button", { name: "Submit quiz" }).click();
  await expect(page.getByText("You passed!")).toBeVisible();
});
