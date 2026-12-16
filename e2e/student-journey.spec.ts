import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { API_URL, PASSWORD, createPublishedCourse, uniqueEmail } from "./helpers";



test("a new student signs up, enrolls in a course and completes its lesson", async ({ page }) => {
  const title = "E2E Course " + randomUUID().slice(0, 8);
  await createPublishedCourse(title);

  // Sign up through the form.
  await page.goto("/register");
  await page.getByLabel("Full name").fill("E2E Student");
  await page.getByLabel("Email").fill(uniqueEmail("e2e.student"));
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  // Find the course in the catalog and open it.
  await page.goto("/courses");
  await page.getByLabel("Search courses").fill(title);
  await page.getByRole("link", { name: title }).click();
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();

  // Enroll and open the first lesson.
  await page.locator("a, button", { hasText: /^Enroll$/ }).first().click();
  await expect(page.getByText("You are enrolled.")).toBeVisible();
  await page.locator("a, button", { hasText: "Continue learning" }).first().click();
  await expect(page.getByRole("heading", { name: "Your first lesson" })).toBeVisible();

  // Finish the lesson. It is the only one, so the whole course is complete.
  await page.locator("button", { hasText: "Mark as complete" }).click();
  await expect
    .poll(async function () {
      const res = await page.request.get(API_URL + "/api/student/enrollments");
      const body = await res.json();
      return body.data.map(function (e: { course: { title: string }; status: string }) { return e.course.title + ":" + e.status; });
    })
    .toContain(title + ":COMPLETED");
});
