import { openTrial } from "./trial";
import { test, expect } from "@playwright/test";
import stationData from "../../data/hue-stations.json" with { type: "json" };

const stationAnswers = new Map(
  [
    ...stationData.historicalSites,
    ...Object.values(stationData.extraCategories),
  ].flatMap((b) => b.items.map((i) => [i.id, i.challenge.answerIndex] as const)),
);
const answerOf = (id: string) => stationAnswers.get(id)!;

for (const width of [320, 375, 390, 430])
  test("rescue " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.goto("/");
    await openTrial(page);
    const click = async (s: string) =>
      page.getByText(s, { exact: false }).last().click();
    const fit = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    await click("Mở sổ ấn");
    await expect(page.locator('nav[aria-label="Mục lục"] button')).toHaveCount(4);
    await fit();
    await page.locator("[data-jump-site=minh-mang]").click();
    await fit();
    await expect(page.locator(".walk")).not.toContainText("cổng phụ");
    await expect(page.locator('.route-stop[aria-current="step"]')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('button[data-open-item="mm-01"]:not(.route-stop)')).toBeInViewport();
    const header = await page.locator("[data-board-header]").boundingBox();
    const next = await page.locator("[data-route-next]").boundingBox();
    expect(next!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
    const right = answerOf("mm-01");
    const wrong = (right + 1) % 4;
    await page.locator(".route-stop").first().click();
    await expect(page.locator("#btnCloseSheet").locator("..")).toContainText("Đại Hồng Môn");
    await page.locator("#sheetObsInput").fill("Dòng một\nRiêng Minh");
    await expect(page.locator("[data-action=submit-answer]")).toBeDisabled();
    await page.locator(`[data-pick-option="${wrong}"]`).click();
    await page.locator("[data-action=submit-answer]").click();
    await page.getByText(/đã chọn chưa đúng/).waitFor();
    await expect(page.locator("#stationVerdict")).toBeFocused();
    await expect(page.locator("#btnNextStop")).toHaveCount(0);
    await expect(page.getByText("Để sau · Giữ lượt cứu ô")).toBeVisible();
    await expect(page.locator("[data-action=switch-to-other]")).toBeInViewport({ratio: 1});
    await expect(page.locator("#btnCloseSheet")).toBeInViewport({ratio: 1});
    await expect(page.locator("#btnCloseSheet")).toHaveCSS("width", "44px");
    await expect(page.getByText("Giải mã câu chuyện")).toHaveCount(0);
    await expect(page.getByText("Đáp án chuẩn tại hiện trường")).toHaveCount(0);
    await page.reload();
    await page.getByText(/đã chọn chưa đúng/).waitFor();
    await expect(page.getByText("Đáp án chuẩn tại hiện trường")).toHaveCount(0);
    if (width === 375) {
      await page.getByText("Để sau · Giữ lượt cứu ô").click();
      await expect(page.locator("[data-route-next] button")).toContainText("Chờ An");
      await page.locator("[data-route-next] button").click();
      await expect(page.getByText(/đã chọn chưa đúng/)).toBeVisible();
      await expect(page.locator("#btnNextStop")).toHaveCount(0);
    }
    await click("Đổi sang An");
    await expect(page.locator("#sheetObsInput")).toHaveValue("");
    await expect(page.getByText("Giải mã câu chuyện")).toHaveCount(0);
    await expect(page.getByText("Đáp án chuẩn tại hiện trường")).toHaveCount(0);
    await expect(
      page.locator("[data-pick-option]:not([disabled])"),
    ).toHaveCount(4);
    await page.locator(`[data-pick-option="${right}"]`).click();
    await page.locator("[data-action=submit-answer]").click();
    await page.getByText("Đã đóng ấn · An").waitFor();
    await expect(page.getByText("An đã cứu ô và đóng ấn")).toBeInViewport();
    await expect(page.locator("#btnNextStop")).toBeInViewport({ratio: 1});
    await page.reload();
    await page.getByText("Đã đóng ấn · An").waitFor();
    await page.getByRole("button", { name: "Đóng thẻ", exact: true }).click();
    await page.locator("#btnPhonePersona").click();
    await page.locator("[data-edit-slot=p1]").click();
    await page.locator("#btnEnterHome").click();
    await page.locator("[data-jump-site=minh-mang]").click();
    await page.locator(".route-stop").first().click();
    await expect(page.locator("#sheetContent")).toContainText("Riêng Minh");
    await page.locator("#btnEditNote").click();
    await page.locator("#sheetObsInput").fill("Ghi sau khi cứu ô");
    await page.locator("#btnSaveEditedNote").click();
    await expect(page.locator("#sheetContent")).toContainText(
      "Ghi sau khi cứu ô",
    );
    await fit();
  });
test("production full board", async ({ page }) => {
  await page.goto("http://localhost:4188");
  await openTrial(page);
  await page.getByText("Mở sổ ấn").click();
  await page.locator("[data-jump-site=minh-mang]").click();
  await expect(page.getByText("Chạm tên để đổi lượt")).toHaveCount(0);
  await page.locator(".route-stop").first().click();
  for (let i = 0; i < 9; i++) {
    const id = "mm-" + String(i + 1).padStart(2, "0");
    await page.locator(`[data-pick-option="${answerOf(id)}"]`).click();
    await page.locator("[data-action=submit-answer]").click();
    await page.locator("[data-action=reset-tile]").waitFor();
    await page.locator(i === 8 ? "#btnCloseSheet" : "#btnNextStop").click();
  }
  await expect(page.getByText("8 Bingo", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Đóng thông báo Sắc phong" }).first().click();
  await expect(page.getByText("8 Bingo", { exact: true })).toBeVisible();
});
test("profile, two misses and persistent center lock", async ({ page }) => {
  await page.goto("/");
  await openTrial(page);
  await page.locator("input").fill("Bình");
  await page.locator("[data-pick-char]").nth(1).click();
  await page.getByText("Mở sổ ấn").click();
  await page.locator("[data-jump-site=minh-mang]").click();
  await page.locator("[data-history-mode=bingo]").click();
  await page.locator(".bingo-cell").nth(4).click();
  const wrong = (answerOf("mm-05") + 1) % 4;
  for (const player of ["Bình", "An"]) {
    await page.locator(`[data-pick-option="${wrong}"]`).click();
    await page.locator("[data-action=submit-answer]").click();
    if (player === "Bình") await page.getByText("Đổi sang An").click();
  }
  await page.getByText(/Ô này đã khóa/).waitFor();
  await expect(page.locator("#stationVerdict")).toContainText("Hàng 2, Cột 2, Chéo chính, Chéo phụ");
  await expect(page.locator("#btnNextStop")).toBeInViewport({ ratio: 1 });
  await expect(page.locator("#sheetContent .audio-play")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Đóng thẻ", exact: true }).click();
  await expect(page.locator(".bingo-cell-locked")).toHaveCount(1);
  await expect(page.getByText(/1 ô đã khóa/)).toBeVisible();
  await page.locator("#btnPhonePersona").click();
  await expect(page.locator("[data-edit-slot=p1]")).toContainText("Bình");
  await expect(page.locator("[data-edit-slot=p1] svg").first()).toHaveAttribute(
    "aria-label",
    /Nho Sinh/i,
  );
});
test("all eleven boards on narrow phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  await openTrial(page);
  await page.locator("#btnEnterHome").click();
  for (const [id, count] of Object.entries({
    "dai-noi": 16,
    "minh-mang": 9,
    "tu-duc": 12,
    "khai-dinh": 9,
    "thien-mu": 6,
    "an-dinh": 6,
    "quoc-hoc": 6,
    "bao-tang-co-vat": 9,
    architecture: 12,
    cuisine: 12,
    lifestyle: 6,
  })) {
    await page
      .locator('[data-jump-site="' + id + '"],[data-open-section="' + id + '"]')
      .click();
    if (!["architecture", "cuisine", "lifestyle"].includes(id)) {
      await expect(page.locator("[data-history-mode]").first()).toHaveText(
        "Lộ trình",
      );
      for (const tab of await page.locator("[data-history-mode]").all())
        expect((await tab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(page.locator(".route-stop b")).toHaveText(
        Array.from({ length: count }, (_, i) => String(i + 1)),
      );
      const fits = await page.locator(".route-map").evaluate((map) => {
        const bounds = map.getBoundingClientRect();
        const labels = Array.from(map.querySelectorAll(".route-stop b, .route-stop span"));
        return labels.every((label, i) => {
          const rect = label.getBoundingClientRect();
          return (
            rect.left >= bounds.left &&
            rect.right <= bounds.right &&
            rect.top >= bounds.top &&
            rect.bottom <= bounds.bottom &&
            labels.slice(i + 1).every((other) => {
              const b = other.getBoundingClientRect();
              return rect.right <= b.left || b.right <= rect.left ||
                rect.bottom <= b.top || b.bottom <= rect.top;
            })
          );
        });
      });
      expect(fits, id).toBe(true);
      await expect(page.locator(".walk p")).toHaveText("Chạm số để mở trạm.");
      await page.getByRole("button", { name: "Xem toàn cảnh" }).click();
      await expect(page.locator(".route-stop span").first()).toBeHidden();
      await page.getByRole("button", { name: "Xem chi tiết", exact: true }).click();
      await page.locator("[data-history-mode=bingo]").click();
    } else await expect(page.locator("[data-history-mode]")).toHaveCount(0);
    const rules = page.getByText("Đóng đủ ấn trên một hàng");
    await expect(rules).toContainText("mọi đường qua ô đó đều bị khóa");
    expect((await rules.innerText()).includes("đường chéo")).toBe(count === 9 || count === 16);
    await expect(page.locator(".bingo-cell")).toHaveCount(count);
    expect(
      await page
        .locator("#phoneBody")
        .evaluate((x) => x.scrollWidth <= x.clientWidth),
    ).toBe(true);
    await page.locator(".bingo-cell").first().click();
    await page.locator("#sheetObsInput").waitFor();
    if (id === "cuisine") {
      await page.locator('[data-rate-slot=p1][data-rate-star="4"]').click();
      await page.reload();
      await page.locator("#sheetObsInput").waitFor();
    }
    await page.locator("#btnCloseSheet").click();
    await page.locator("#btnBackToHome").click();
  }
});

test("private journal, separate scores and PNG at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await openTrial(page);
  await expect(page.locator("[data-pick-char]")).toHaveCount(4);
  await page.locator("input").fill("NguyễnThịThanh");
  await page.locator("#btnEnterHome").click();
  await page.locator("[data-open-section=cuisine]").click();
  await page.locator("[data-open-item=cu-01]").click();
  await page.locator("#sheetObsInput").fill("Riêng <em>Huế</em>");
  for (const [slot, star] of [
    ["p1", 5],
    ["p2", 2],
  ]) {
    const choice = page.locator(
      `[data-rate-slot=${slot}][data-rate-star="${star}"]`,
    );
    await choice.click();
    await expect(choice).toHaveAttribute("aria-pressed", "true");
  }
  await page.reload();
  await expect(page.locator("[aria-pressed=true][data-rate-slot]")).toHaveCount(
    2,
  );
  expect(
    await page
      .locator("#sheetContent")
      .evaluate((x) => x.scrollWidth <= x.clientWidth),
  ).toBe(true);
  await page.locator("#btnCloseSheet").click();
  await page.locator("[data-phone-nav=recap]").click();
  await expect(page.getByText("3.5★")).toBeVisible();
  await expect(page.getByText("Riêng <em>Huế</em>")).toBeVisible();
  const download = page.waitForEvent("download", { timeout: 8000 });
  await page.locator("#btnSavePostcard").click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("so-an-kinh-ky.png");
  const { readFile } = await import("node:fs/promises");
  const { PNG } = await import("pngjs");
  const png = PNG.sync.read(await readFile(await file.path()));
  expect([png.width, png.height]).toEqual([1080, 1440]);
  await page.locator("#btnPhonePersona").click();
  await page.locator("[data-edit-slot=p2]").click();
  await page.locator("#btnEnterHome").click();
  await page.locator("[data-phone-nav=recap]").click();
  await expect(page.locator("#phoneBody")).not.toContainText("Riêng");
  await page.getByText("3.5★").click();
  await expect(page.locator("#sheetObsInput")).toHaveValue("");
});
test("walking number survives grid switch without zoom", async ({ page }) => {
  await page.goto("/");
  await openTrial(page);
  await page.locator("#btnEnterHome").click();
  await page.locator("[data-jump-site=dai-noi]").click();
  await expect(page.getByText("Phóng to", { exact: true })).toHaveCount(0);
  await expect(page.locator(".route-stop[data-open-item=dn-09] b")).toHaveText(
    "8",
  );
  await page.locator(".route-stop[data-open-item=dn-09]").click();
  await expect(page.locator("#sheetContent")).toContainText("Trạm 08");
  await page.locator("#btnCloseSheet").click();
  await page.locator("[data-history-mode=bingo]").click();
  const cells = page.locator(".bingo-cell");
  await expect(cells.nth(7)).toHaveAttribute("data-open-item", "dn-09");
  await expect(cells.nth(7)).toContainText("08");
  await expect(cells.nth(8)).toHaveAttribute("data-open-item", "dn-10");
  await expect(cells.nth(9)).toHaveAttribute("data-open-item", "dn-08");
});

for (const width of [320, 360, 375, 390, 430]) {
  test("Đại Nội · tab và lượt cứu " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 740 : 760 });
    await page.goto("/");
    await openTrial(page);
    await page.getByText("Mở sổ ấn").click();
    await page.locator("[data-jump-site=dai-noi]").click();
    const header = page.locator("[data-board-header]");
    await expect(header).toContainText("Xem luật ở Bảng Bingo");
    for (const mode of ["bingo", "route"]) {
      const tab = header.locator('[data-history-mode="' + mode + '"]');
      await expect(tab).toBeInViewport({ ratio: 1 });
      const box = (await tab.boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expect(tab).toHaveAttribute("aria-pressed", "true");
    }
    await expect(page.locator('.route-stop[aria-current="step"]')).toBeInViewport({ratio: 1});
    await expect(page.locator('.route-stop[aria-current="step"] span')).toBeInViewport({ratio: 1});
    await page.locator("[data-route-next] button").click();
    const sheet = page.locator(".sheet-panel");
    await expect(sheet.getByText("Kỳ Đài", { exact: true })).toHaveCount(1);
    const right = answerOf("dn-01");
    const submit = sheet.locator("[data-action=submit-answer]");
    await sheet.locator('[data-pick-option="' + ((right + 1) % 4) + '"]').click();
    await submit.click();
    await expect(sheet).toContainText("Chờ An");
    await sheet.getByText("Đổi sang An").click();
    await expect(sheet).toContainText("Đến lượt bạn cứu ô");
    await expect(sheet).not.toContainText("Chờ An");
    await sheet.locator('[data-pick-option="' + right + '"]').click();
    await expect(submit).toBeInViewport({ratio: 1});
    await submit.click();
    await expect(sheet).toContainText("An đã cứu ô và đóng ấn");
    await expect(sheet.locator("#btnNextStop")).toBeInViewport({ratio: 1});
  });
}
