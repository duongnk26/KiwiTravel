import { test, expect } from "@playwright/test";

test("first visit, new profile, recovery and invitation", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await page.getByText("Tạo chuyến mới").click();
  await expect(page.locator("#charNameInput")).toHaveCount(0);
  const name = page.getByLabel("Tên của bạn");
  await expect(name).toHaveValue("");
  const create = page.getByRole("button", { name: "Tạo chuyến", exact: true });
  await expect(create).toBeDisabled();
  await name.fill("Mai");
  await expect(create).toBeEnabled();
  await page.getByText("Quay lại").click();
  await page.getByText("Khôi phục chuyến").click();
  await expect(page.getByLabel("Mã cá nhân")).toBeVisible();
  await page.getByText("Quay lại").click();
  await page.getByText("Tham gia bằng lời mời").click();
  await page.route("**/api/invites/preview", (r) =>
    r.fulfill({ json: { name: "Hà" } }),
  );
  await page
    .getByLabel("Dán liên kết mời")
    .fill(page.url() + "#invite=" + "a".repeat(64));
  await expect(page.getByText(/Hà mời bạn/)).toBeVisible();
  await expect(name).toHaveValue("");
  await expect(
    page.getByRole("button", { name: "Tham gia", exact: true }),
  ).toBeDisabled();
});
