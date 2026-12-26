import { openTrial } from "./trial";
import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { PNG } from "pngjs";
import data from "../../data/hue-stations.json" with { type: "json" };
for (const width of [320, 390, 430])
  test("Sắc phong " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.goto("/");
    await openTrial(page);
    await page.locator("#btnEnterHome").click();
    await page.locator("[data-phone-nav=seals]").click();
    await expect(page.locator("[data-open-diploma]")).toHaveCount(10);
    expect(
      await page
        .locator("#phoneBody")
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    ).toBe(true);
    await page.getByText("8 khu di tích").click();
    await page.getByText(/Minh Mạng →/).click();
    for (const i of data.historicalSites[1].items.slice(0, 3)) {
      await page
        .locator('[data-open-item="' + i.id + '"]')
        .first()
        .click();
      await page
        .locator('[data-pick-option="' + i.challenge.answerIndex + '"]')
        .click();
      await page.locator('[data-action="submit-answer"]').click();
      await page
        .locator('[data-action="submit-answer"]')
        .waitFor({ state: "hidden" });
      await page.locator("#btnCloseSheet").click();
    }
    await page.getByText("Xem Sắc phong").click();
    const [dl] = await Promise.all([
      page.waitForEvent("download"),
      page.getByText("Lưu ảnh Sắc phong").click(),
    ]);
    const pic = PNG.sync.read(await readFile(await dl.path()));
    expect([pic.width, pic.height]).toEqual([1080, 1080]);
    await page.keyboard.press("Escape");
    await page.reload();
    await page.locator("[data-phone-nav=seals]").click();
    await expect(page.getByText("Xem Sắc phong")).toHaveCount(0);
  });
