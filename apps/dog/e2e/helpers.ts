import { expect, type Page } from "@playwright/test";

export const TUESDAY = "day=2026-12-22&time=12:30&min=30";

/** Venerdì 18 dicembre 2026, ore 9:00: i percorsi non dipendono da quando girano. */
export const start = async (page: Page, path = "/") => {
  await page.clock.install({ time: new Date(2026, 11, 18, 9, 0) });
  await page.goto(path);
};

export async function sendRequest(page: Page, sitter: string, query = TUESDAY) {
  await page.goto(`/request/${sitter}?${query}`);
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Request sent" })).toBeVisible();
}

export const sitterReplies = (page: Page) => page.clock.fastForward("00:10");
