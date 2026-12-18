import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { TUESDAY, sendRequest, sitterReplies, start } from "./helpers";

/** Regole WCAG 2.0/2.1 A e AA, più le buone pratiche di axe. In più: niente scorrimento orizzontale a 320 px. */
async function check(page: Page) {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);

  const size = page.viewportSize()!;
  await page.setViewportSize({ width: 320, height: size.height });
  const overflow = await page.evaluate(() =>
    [document.documentElement, document.querySelector("main")!].map((el) => el.scrollWidth - el.clientWidth),
  );
  expect(overflow).toEqual([0, 0]);
  await page.setViewportSize(size);
}

for (const [name, path] of [
  ["home", "/"],
  ["dog profile", "/dog"],
  ["search", `/search?${TUESDAY}`],
  ["search, nobody free", "/search?day=2026-12-22&time=07:00"],
  ["sitter profile", `/sitters/marta?${TUESDAY}`],
  ["sitter not available", "/sitters/marta?day=2026-12-20&time=12:30"],
  ["sitter not found", "/sitters/nobody"],
  ["review", `/request/marta?${TUESDAY}`],
  ["review, less than a day ahead", "/request/marta?day=2026-12-18&time=15:00"],
  ["no walks yet", "/walks"],
  ["walk not found", "/walks/nope"],
  ["sitter today", "/sitter"],
  ["page not found", "/nothing"],
]) {
  test(`accessibility: ${name}`, async ({ page }) => {
    await start(page, path);
    await check(page);
  });
}

test("accessibility: dog profile with an error", async ({ page }) => {
  await start(page, "/dog");
  await page.getByLabel("Name", { exact: true }).fill("");
  await page.getByRole("button", { name: "Save" }).click();
  await check(page);
});

test("accessibility: request sent, accepted, cancelled and listed", async ({ page }) => {
  await start(page);
  await sendRequest(page, "marta");
  await check(page);
  await sitterReplies(page);
  await check(page);

  await page.goto(`/request/leo?${TUESDAY}`);
  await expect(page.getByRole("alert")).toBeVisible();
  await check(page);

  await page.goto("/walks");
  await page.getByRole("link", { name: /Marta R\./ }).click();
  await page.getByRole("link", { name: "Cancel this walk" }).click();
  await check(page);
  await page.getByRole("button", { name: "Cancel the walk" }).click();
  await check(page);
  await page.goto("/walks");
  await check(page);
  await page.goto("/");
  await check(page);
});

test("accessibility: declined request and late cancellation", async ({ page }) => {
  await start(page);
  await sendRequest(page, "ines");
  await sitterReplies(page);
  await expect(page.getByRole("heading", { level: 1, name: /didn't take/ })).toBeVisible();
  await check(page);

  await sendRequest(page, "marta", "day=2026-12-18&time=15:00&min=30");
  await sitterReplies(page);
  await page.getByRole("link", { name: "Cancel this walk" }).click();
  await expect(page.getByRole("button", { name: /Cancel and pay/ })).toBeVisible();
  await check(page);
});
