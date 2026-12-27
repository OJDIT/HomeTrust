import { expect, test } from "@playwright/test";

test("public homepage explains HomeTrust and exposes account entry points", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Home decisions, with more trust." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Create your free account" })).toHaveAttribute("href", "/signup");
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
});

test("account entry pages render semantic forms", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Sign in", exact: true })).toBeVisible();
  await expect(page.getByLabel("Email address")).toHaveAttribute("type", "email");
  await page.goto("/signup");
  await expect(page.getByLabel("Full name")).toBeVisible();
});

test("password recovery has an email form", async ({ page }) => {
  await page.goto("/forgot-password");
  await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
  await expect(page.getByLabel("Email address")).toHaveAttribute("type", "email");
});
