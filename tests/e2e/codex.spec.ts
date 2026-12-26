import { test, expect } from "@playwright/test";
import { openTrial } from "./trial";
import data from "../../data/hue-stations.json" with { type: "json" };
for (const width of [320, 390, 430])
  test("Sổ tay " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("http://localhost:4188");
    await openTrial(page);
    await page.getByText("Mở sổ ấn").click();
    await page.locator("[data-phone-nav=codex]").click();
    await expect(page.getByText("Xem lộ trình →")).toHaveCount(8);
    const fits = async () =>
      expect(
        await page
          .locator("#phoneBody")
          .evaluate((e) => e.scrollWidth <= e.clientWidth),
      ).toBeTruthy();
    await fits();
    await page.getByText("Từ điển", { exact: true }).click();
    const term = page.getByLabel("Tìm thuật ngữ");
    await expect(page.locator("details.word")).toHaveCount(26);
    await term.fill("men thuy tinh");
    await expect(page.locator("details.word")).toHaveCount(0);
    await term.fill("phap lam");
    await page.locator("details.word summary").first().click();
    await fits();
    await page.getByText("Pháp lam ›", { exact: true }).click();
    const i = data.extraCategories.architecture.items[3];
    await page
      .locator('[data-pick-option="' + i.challenge.answerIndex + '"]')
      .click();
    await page.locator("[data-action=submit-answer]").click();
    await page.locator("#btnCloseSheet").click();
    await expect(term).toHaveValue("phap lam");
    await expect(page.locator("details.word[open]")).toHaveCount(1);
    await page.getByText("Giải mã", { exact: true }).click();
    await page.getByLabel("Tìm giải mã").fill("phap lam");
    await fits();
    await page.getByText("Pháp lam", { exact: true }).click();
    await expect(
      page.getByText("Giải mã câu chuyện", { exact: true }),
    ).toBeVisible();
    await page.locator("#btnCloseSheet").click();
    await expect(page.getByLabel("Tìm giải mã")).toHaveValue("phap lam");
  });
