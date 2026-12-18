import { expect, test } from "@playwright/test";

test("on desktop the app stays in a centered phone frame", async ({ page }) => {
  await page.goto("/");
  const box = (await page.getByRole("main").boundingBox())!;
  expect(box.width).toBeLessThanOrEqual(430);
  expect(Math.abs(box.x + box.width / 2 - 640)).toBeLessThan(2);
});
