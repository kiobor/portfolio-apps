import { expect, test, type Page } from "@playwright/test";
import { sendRequest, sitterReplies, start } from "./helpers";
import { check } from "./check";

const heading = (page: Page, name: string | RegExp) => page.getByRole("heading", { level: 1, name });

async function confirmed(page: Page) {
  await start(page);
  await sendRequest(page, "marta");
  await sitterReplies(page);
  await expect(heading(page, "Marta said yes")).toBeVisible();
}

test("replayed walk: live, help, report and rating", async ({ page }) => {
  await confirmed(page);
  await check(page);
  await page.getByRole("button", { name: "Demo: play the walk now" }).click();
  await expect(heading(page, "Biscuit is out")).toBeFocused();
  await page.clock.runFor("00:35");
  await check(page);
  await page.getByRole("link", { name: "Something wrong?" }).click();
  await page.getByRole("button", { name: "Call Marta" }).click();
  await check(page);
  await page.getByRole("link", { name: "Back to the walk" }).click();
  await page.clock.runFor("00:40");
  await expect(heading(page, "Walk done")).toBeVisible();
  await page.getByLabel("5 stars").check();
  await check(page);
});

test("walk run by the sitter with the keyboard, read by the owner", async ({ page }) => {
  await confirmed(page);
  const press = async (role: "link" | "button", name: string | RegExp) => {
    await page.getByRole(role, { name }).focus();
    await page.keyboard.press("Enter");
  };

  await press("link", "Demo: walk it as the sitter");
  await check(page);
  await press("button", "Start walk");
  await check(page);
  for (const box of await page.getByRole("checkbox").all()) {
    await box.focus();
    await page.keyboard.press("Space");
  }
  await press("button", "Start walk");
  await expect(heading(page, "Walking Biscuit")).toBeFocused();
  await press("button", "Pee");
  await press("button", "Photo");
  await press("button", "Undo");
  await expect(page.getByRole("status")).toContainText("Pee logged");
  await press("button", "Photo");
  await check(page);
  await press("link", "Report a problem");
  await check(page);
  await press("link", "Back to the walk");
  await press("button", "End walk");
  await expect(heading(page, "How did it go?")).toBeFocused();
  await check(page);
  await page.getByLabel("Note for Sam").fill("Calm all the way.");
  await press("button", "Send report");
  await expect(heading(page, "Report sent")).toBeFocused();
  await check(page);
  await press("link", "See it as Sam");
  await expect(page.getByText("Calm all the way.")).toBeVisible();
  await check(page);
});

test("sitter gives up and the owner asks someone else", async ({ page }) => {
  await confirmed(page);
  await page.getByRole("link", { name: "Demo: walk it as the sitter" }).click();
  await page.getByRole("link", { name: "I can't make it" }).click();
  await page.getByRole("button", { name: "Give up this walk" }).click();
  await check(page);
  await page.getByLabel("I'm ill").check();
  await page.getByRole("button", { name: "Give up this walk" }).click();
  await check(page);
  await page.getByRole("link", { name: "See it as Sam" }).click();
  await check(page);
  await page.getByRole("button", { name: "Ask Leo" }).click();
  await expect(heading(page, "Request sent")).toBeFocused();
});

test("sitter accepts or declines the sample request", async ({ page }) => {
  await start(page, "/sitter/requests/rex");
  await check(page);
  await page.getByRole("button", { name: "Accept" }).click();
  await expect(heading(page, "Walk accepted")).toBeFocused();
  await check(page);
  await page.goto("/sitter");
  await check(page);
  await page.getByRole("link", { name: /Rex/ }).click();
  await expect(heading(page, /^Rex/)).toBeVisible();
  await check(page);
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await page.getByRole("button", { name: "Start walk" }).click();
  await expect(heading(page, "Walking Rex")).toBeFocused();
  await page.getByRole("button", { name: "Pee" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "End walk" })).toBeVisible();
  await check(page);
  await page.evaluate(() => localStorage.clear());
  await page.goto("/sitter/requests/rex");
  await page.getByRole("button", { name: "Decline" }).click();
  await check(page);
});
