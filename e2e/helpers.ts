import { expect, request as pwRequest, Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

export const API_URL = process.env.API_URL || "http://localhost:4000";
export const PASSWORD = "Password123";

export function uniqueEmail(prefix: string) {
  return prefix + "." + randomUUID().slice(0, 8) + "@example.com";
}

// Builds a published course with one lesson through the API, so a journey does not depend on seeded data.
// With quiz: true the lesson also gets a two-question quiz that needs 100 percent to pass.
export async function createPublishedCourse(title: string, options: { quiz?: boolean } = {}) {
  const api = await pwRequest.newContext({ baseURL: API_URL });
  const email = uniqueEmail("e2e.teacher");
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
  const madeLesson = await api.post("/api/modules/" + mod.id + "/lessons", { data: { title: "Your first lesson", contentMd: "Welcome to the course." } });
  expect(madeLesson.ok()).toBeTruthy();
  const lesson = (await madeLesson.json()).lesson;

  if (options.quiz) {
    const quiz = await api.put("/api/lessons/" + lesson.id + "/quiz", {
      data: {
        title: "Checkpoint",
        passingScorePercent: 100,
        questions: [
          { text: "First question", options: [{ text: "right 1", isCorrect: true, explanation: "because 1" }, { text: "wrong 1", isCorrect: false }] },
          { text: "Second question", options: [{ text: "right 2", isCorrect: true, explanation: "because 2" }, { text: "wrong 2", isCorrect: false }] },
        ],
      },
    });
    expect(quiz.ok()).toBeTruthy();
  }

  const published = await api.post("/api/courses/" + course.id + "/publish");
  expect(published.ok()).toBeTruthy();
  await api.dispose();
}

// Signs up through the register form and waits for the dashboard.
export async function signUpAs(page: Page, role: "Student" | "Instructor") {
  await page.goto("/register");
  await page.getByLabel("Full name").fill("E2E " + role);
  await page.getByLabel("Email").fill(uniqueEmail("e2e." + role.toLowerCase()));
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByLabel("I am a").selectOption({ label: role });
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

// Logs in through the login form and waits for the dashboard.
export async function loginAs(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}
