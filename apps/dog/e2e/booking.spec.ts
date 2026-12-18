import { expect, test } from "@playwright/test";
import { sitterReplies, start } from "./helpers";

test("books a walk with the keyboard and keeps it after a reload", async ({ page }) => {
  await start(page);
  const heading = (name: string) => page.getByRole("heading", { level: 1, name });
  const enter = async (role: "link" | "button", name: string) => {
    await page.getByRole(role, { name }).focus();
    await page.keyboard.press("Enter");
  };

  await enter("link", "Book a walk");
  await expect(heading("Find a sitter")).toBeFocused();
  await page.getByLabel("Day").selectOption("2026-12-22");
  await expect(page.getByRole("status")).toHaveText("3 sitters free");
  // La scheda intera è cliccabile, anche lontano dal nome.
  await page.getByRole("listitem").filter({ hasText: "Marta R." }).click({ position: { x: 300, y: 60 } });
  await expect(heading("Marta R.")).toBeFocused();
  await enter("link", "Request Tue 22 Dec, 12:30");
  await enter("button", "Send request");
  await expect(heading("Request sent")).toBeFocused();

  await sitterReplies(page);
  await expect(heading("Marta said yes")).toBeVisible();
  await page.reload();
  await expect(heading("Marta said yes")).toBeVisible();
});

test("opens every new screen from the top", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 480 });
  await start(page, "/sitters/marta?day=2026-12-22&time=12:30&min=30");
  const scrolled = () => page.getByRole("main").evaluate((el) => el.scrollTop);
  // Uno scorrimento piccolo: il nuovo titolo resterebbe visibile e il focus da solo non lo annullerebbe.
  await page.getByRole("main").evaluate((el) => (el.scrollTop = 10));
  await page.getByRole("button", { name: "My dog" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "About your dog" })).toBeFocused();
  expect(await scrolled()).toBe(0);
});
