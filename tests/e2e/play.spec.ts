import { test, expect } from "@playwright/test";
for (const width of [320, 375, 390, 430])
  test("rescue " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.goto("/");
    const click = async (s: string) =>
      page.getByText(s, { exact: false }).last().click();
    const fit = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    await click("Mở sổ ấn");
    await fit();
    await click("Mở bảng Bingo");
    await fit();
    await page.locator(".tile").first().click();
    await page.locator("textarea").fill("Riêng Minh");
    await click("Mở đáp án");
    await click("Chưa đúng");
    await click("Hủy");
    await click("Chưa đúng");
    await page.reload();
    await expect(page.getByText("Xác nhận không hoàn thành")).toHaveCount(0);
    await click("Chưa đúng");
    await click("Xác nhận không hoàn thành");
    await click("Chuyển cho An");
    await expect(page.locator("textarea")).toHaveValue("");
    await expect(page.getByText("Giải mã câu chuyện")).toHaveCount(0);
    await expect(page.getByText("Đáp án chuẩn tại hiện trường")).toHaveCount(0);
    await click("Mở đáp án");
    await click("Đúng rồi");
    await page.getByText("Đã đóng ấn · An").waitFor();
    await page.reload();
    await page.getByText("Đã đóng ấn · An").waitFor();
    await page.getByRole("button", { name: "Đóng", exact: true }).click();
    await page.locator(".person").first().click();
    await page.locator(".tile").first().click();
    await expect(page.locator("textarea")).toHaveValue("Riêng Minh");
    await fit();
  });
test("production full board", async ({ page }) => {
  await page.goto("http://localhost:4188");
  await page.getByText("Mở sổ ấn").click();
  await page.getByText("Mở bảng Bingo").click();
  await expect(page.locator(".person").last()).toBeDisabled();
  await page.locator(".tile").first().click();
  for (let i = 0; i < 9; i++) {
    await page.getByText(/Mở đáp án/).click();
    await page.getByText(/Đúng rồi/).click();
    await page
      .locator("dialog .primary")
      .filter({ hasText: /Trạm kế tiếp|Về bảng/ })
      .click();
  }
  await expect(page.getByText(/9\/9 ấn · 8\/8 Bingo/)).toBeVisible();
});
test("profile, two misses and persistent center lock", async ({ page }) => {
  await page.goto("/");
  await page.locator("input").fill("Bình");
  await page.locator(".character").nth(1).click();
  await page.getByText("Mở sổ ấn").click();
  await page.getByText("Mở bảng Bingo").click();
  await page.locator(".tile").nth(4).click();
  for (const player of ["Bình", "An"]) {
    await page.getByText("Mở đáp án để đối chiếu (" + player + ")").click();
    await page.getByText("Chưa đúng").click();
    await page.getByText("Xác nhận không hoàn thành").click();
    if (player === "Bình") await page.getByText("Chuyển cho An").click();
  }
  await page.getByText("✕ Không đạt").waitFor();
  await page.reload();
  await page.getByRole("button", { name: "Đóng", exact: true }).click();
  await expect(page.locator(".locked")).toHaveCount(1);
  await expect(
    page.getByText(/Đường khóa · Hàng 2, Cột 2, Chéo chính, Chéo phụ/),
  ).toBeVisible();
  await expect(page.locator(".person").first()).toContainText("Bình");
  await expect(page.locator(".person svg").first()).toHaveAttribute(
    "aria-label",
    /Nho Sinh/i,
  );
});
