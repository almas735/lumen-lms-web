import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { signUpAs } from "./helpers";

test("an instructor builds a course and publishes it, and it appears in the catalog", async ({ page }) => {
  const title = "E2E Built Course " + randomUUID().slice(0, 8);
  await signUpAs(page, "Instructor");

  // Create the course.
  await page.goto("/instructor/courses/new");
  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByLabel("Summary").fill("A course built by the end-to-end test");
  await page.getByLabel("Description").fill("This description is long enough to publish.");
  await page.locator("button[type=submit]").click();

  // Add a module and a lesson in the builder.
  await page.goto("/instructor/courses");
  await expect(page.getByRole("link", { name: title })).toBeVisible();
  await page.getByRole("link", { name: "Manage content" }).first().click();
  await page.getByPlaceholder("New module title").fill("Basics");
  await page.getByRole("button", { name: "Add module" }).click();
  await page.getByPlaceholder("New lesson title").first().fill("First lesson");
  await page.getByRole("button", { name: "Add lesson" }).first().click();
  await expect(page.getByRole("link", { name: "First lesson" })).toBeVisible();

  // Publish it. The page asks for confirmation with a browser dialog.
  await page.goto("/instructor/courses");
  page.once("dialog", function (dialog) { dialog.accept(); });
  await page.getByRole("button", { name: "Publish", exact: true }).click();

  // A published course shows up in the public catalog.
  await expect(page.getByRole("button", { name: "Unpublish" })).toBeVisible();
  await page.goto("/courses");
  await page.getByLabel("Search courses").fill(title);
  await expect(page.getByRole("link", { name: title })).toBeVisible();
});
