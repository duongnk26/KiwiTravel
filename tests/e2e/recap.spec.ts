import { test, expect } from "@playwright/test";
import { openTrial } from "./trial";
import { readFile } from "node:fs/promises";
import { PNG } from "pngjs";
for (const width of [320, 390, 430])
  test("Hồi ký " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.goto("/");
    await openTrial(page);
    await page.locator("#btnEnterHome").click();
    await page.locator("[data-phone-nav=recap]").click();
    await expect(page.getByText("Chưa chấm sao món Huế nào")).toBeVisible();
    await expect(page.locator("#btnAlbum")).toHaveCount(0);
    const images = new Set<string>();
    for (const name of ["Kỳ Đài", "Bún bò Huế", "Ngọ Môn"]) {
      await page.getByRole("button", { name, exact: true }).click();
      expect(
        await page
          .locator("#phoneBody")
          .evaluate((e) => e.scrollWidth <= e.clientWidth),
      ).toBe(true);
      const [dl] = await Promise.all([
        page.waitForEvent("download"),
        page.locator("#btnSavePostcard").click(),
      ]);
      const png = PNG.sync.read(await readFile(await dl.path()));
      expect([png.width, png.height]).toEqual([1080, 1440]);
      images.add(png.data.subarray(0, 1080 * 576 * 4).toString("base64"));
    }
    expect(images.size).toBe(3);
  });
