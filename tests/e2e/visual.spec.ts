import { test, expect } from "@playwright/test";
import { openTrial } from "./trial";
import data from "../../data/hue-stations.json" with { type: "json" };

for (const width of [320, 390, 430]) {
  test("React mobile " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await openTrial(page);
    await page.locator("#btnEnterHome").click();
    await page.addStyleTag({ content: "#phoneToast { visibility:hidden!important }" });
    const shot = async (screen: string) => {
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("#phoneViewport")).toHaveScreenshot(
        width + "-" + screen + ".png",
        { animations: "disabled", maxDiffPixels: 8, threshold: 0.1 },
      );
    };
    await shot("home");
    await page.locator("[data-jump-site=bao-tang-co-vat]").click();
    await expect(page.locator(".route-stop span")).toHaveText([
      "Điện Long An", "Đại pháo", "Vạc đồng", "128 cột & Thơ cổ",
      "Pháp lam", "Đồ sứ ký kiểu", "Ngai vua Duy Tân", "Kho Chàm cổ", "Nhà Tế Tửu",
    ]);
    await shot("route");
    const map = page.locator(".walk-scroll");
    expect(await map.evaluate(m => m.scrollWidth > m.clientWidth)).toBe(true);
    await map.evaluate(m => { m.scrollTop = 0; m.scrollLeft = m.scrollWidth; });
    await expect(page.locator('.route-stop[data-open-item="bt-09"]')).toBeInViewport();
    await page.getByRole("button", { name: "Xem toàn cảnh" }).click();
    expect(await map.evaluate(m => m.scrollWidth <= m.clientWidth)).toBe(true);
    await shot("overview");
    await page.getByRole("button", { name: "Xem chi tiết", exact: true }).click();
    expect(await map.evaluate(m => m.scrollLeft)).toBe(0);
    await page.locator("[data-history-mode=bingo]").click();
    await shot("bingo");
    await page.locator('.bingo-cell[data-open-item="bt-08"]').click();
    await expect(page.locator(".audio-play")).toBeVisible();
    await shot("question-audio");
    const item = data.historicalSites.flatMap(s => s.items).find(i => i.id === "bt-08")!;
    const miss = async () => {
      await page.locator('[data-pick-option="' + ((item.challenge.answerIndex + 1) % 4) + '"]').click();
      await page.locator("[data-action=submit-answer]").click();
    };
    await miss();
    await page.locator("[data-action=switch-to-other]").click();
    await expect(page.locator("[data-pick-option]:enabled")).toHaveCount(4);
    await shot("rescue");
    await miss();
    await expect(page.locator("#stationVerdict")).toContainText("Ô này đã khóa");
    await shot("locked");
    await page.locator("#btnCloseSheet").click();
    await page.locator("#btnBackToHome").click();
    await page.locator("[data-phone-nav=recap]").click();
    await expect(page.locator("#btnAlbum")).toHaveCount(0);
    await shot("recap");
  });
}
