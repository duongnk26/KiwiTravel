import type { Page } from "@playwright/test";

export async function openTrial(page: Page) {
  await page.getByText("Thử trên một máy").click();
  await page.locator("#charNameInput").fill("Minh");
  await page.locator("[data-edit-slot=p2]").click();
  await page.locator("#charNameInput").fill("An");
  await page.locator("[data-edit-slot=p1]").click();
}
