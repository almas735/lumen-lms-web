import { test, expect, request as pwRequest } from "@playwright/test";
import { randomUUID } from "node:crypto";

const API_URL = process.env.API_URL || "http://localhost:4000";
const PASSWORD = "Password123";

// Builds a published course with one lesson through the API, so the journey below does not depend on seeded data.
async function createPublishedCourse(title: string) {
  const api = await pwRequest.newContext({ baseURL: API_URL });
  const email = "e2e.teacher." + randomUUID().slice(0, 8) + "@example.com";
  const registered = await api.post("/api/auth/register", { data: { fullName: "E2E Teacher", email: email, password: PASSWORD, role: "INSTRUCTOR" } });
  expect(registered.ok()).toBeTruthy();
  const login = await api.post("/api/auth/login", { data: { email: email, password: PASSWORD } });
  expect(login.ok()).toBeTruthy();

  const created = await api.post("/api/courses", {
    data: { title: title, summary: "Learn the basics quickly", description: "A short course for the end-to-end test", level: "BEGINNER" },
  });
  const course = (await created.json()).course;
  const madeModule = await api.post("/api/courses/" + course.id + "/modules", { data: { title: "Start here" } });
  const mod = (await madeModule.json()).module;
  const lesson = await api.post("/api/modules/" + mod.id + "/lessons", { data: { title: "Your first lesson", contentMd: "Welcome to the course." } });
  expect(lesson.ok()).toBeTruthy();
  const published = await api.post("/api/courses/" + course.id + "/publish");
  expect(published.ok()).toBeTruthy();
  await api.dispose();
}

test("a new student signs up, enrolls in a course and completes its lesson", async ({ page }) => {
  const title = "E2E Course " + randomUUID().slice(0, 8);
  await createPublishedCourse(title);

  // Sign up through the form.
  await page.goto("/register");
  await page.getByLabel("Full name").fill("E2E Student");
  await page.getByLabel("Email").fill("e2e.student." + randomUUID().slice(0, 8) + "@example.com");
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
