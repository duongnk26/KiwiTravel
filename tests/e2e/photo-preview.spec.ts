import { expect, test, type Page } from "@playwright/test";

async function checkWidth(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page
      .locator("html,dialog[open],figure,figcaption")
      .evaluateAll((nodes) =>
        nodes.every((n) => n.scrollWidth <= n.clientWidth),
      ),
  ).toBe(true);
}

for (const width of [320, 390, 430]) {
  test(`Nhật ký ảnh mẫu ở ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/photo-preview.html");
    await checkWidth(page);
    await page.getByText("Ảnh kỷ niệm").click();
    const rows = page.locator(".photo-row");
    await expect(rows).toHaveCount(3);
    await expect(rows.first().locator("h3")).toHaveText([
      "Kỳ Đài",
      /Hành lang/,
    ]);
    await expect(rows.nth(1).locator("h3")).toHaveText(["Ngọ Môn", "Ngọ Môn"]);
    await expect(rows.nth(1).locator("strong")).toHaveText(["Minh", "An"]);
    await checkWidth(page);
    expect(
      await rows
        .first()
        .locator("h3")
        .last()
        .evaluate(
          (n) => n.clientHeight > parseFloat(getComputedStyle(n).lineHeight),
        ),
    ).toBe(true);
    const photos = await rows
      .nth(1)
      .locator("img")
      .evaluateAll(async (imgs) =>
        Promise.all(
          imgs.map(async (i) => {
            if (!(i instanceof HTMLImageElement)) throw Error("Thiếu ảnh mẫu");
            await i.decode();
            return [
              i.naturalWidth > i.naturalHeight,
              getComputedStyle(i).objectFit,
            ];
          }),
        ),
      );
    expect(photos).toEqual([
      [false, "cover"],
      [true, "cover"],
    ]);
    await page.getByText("Đóng", { exact: true }).click();
    await page.locator("select").last().selectOption("2");
    await page.getByText("Xem và ghim ảnh").click();
    await checkWidth(page);
  });
}

test("Chọn và bỏ ảnh chờ chỉ trong bản mẫu", async ({ page }) => {
  const calls: string[] = [];
  page.on("request", (req) => {
    if (req.url().includes("/api/")) calls.push(req.url());
  });
  await page.goto("/photo-preview.html");
  const sample = page.locator("select").first();
  const close = page.getByText("Đóng", { exact: true });
  const station = page.getByText("Xem và ghim ảnh");
  await sample.selectOption("Album trống");
  await page.getByText("Ảnh kỷ niệm").click();
  await expect(page.getByText("Chưa có ảnh ghim.")).toBeVisible();
  await close.click();
  await sample.selectOption("Một ảnh");
  await station.click();
  await page.locator("input").setInputFiles("icons/icon-180.png");
  await expect(page.getByText("Chọn ảnh để ghim")).toHaveCount(0);
  await close.click();
  await page.getByText("Ảnh kỷ niệm").click();
  await expect(page.locator("figure")).toHaveCount(2);
  const drop = page.getByText("Bỏ ảnh chờ");
  page.once("dialog", (d) => d.dismiss());
  await drop.click();
  await expect(drop).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await drop.click();
  await expect(page.locator("figure")).toHaveCount(1);
  await close.click();
  await sample.selectOption("Lỗi tải");
  await station.click();
  await page.getByText(/Thử lại/).click();
  await expect(page.locator("img")).toBeVisible();
  await page.getByText("Làm mới", { exact: true }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Xóa ảnh", { exact: true }).click();
  await expect(page.getByText("Chọn ảnh để ghim")).toBeVisible();
  expect(calls).toEqual([]);
});
