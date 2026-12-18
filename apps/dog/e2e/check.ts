import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** Regole WCAG 2.0/2.1 A e AA, più le buone pratiche di axe. In più: niente scorrimento orizzontale a 320 px. */
export async function check(page: Page) {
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
