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
    await page.evaluate(() => {
      document.addEventListener("animationstart", (e) => {
        const id =
          "event-" +
          ((e.target as Element).classList.contains("new-line")
            ? "new-line"
            : e.animationName);
        sessionStorage.setItem(
          id,
          String(Number(sessionStorage.getItem(id)) + 1),
        );
      });
    });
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
    const count = (name: string) =>
      page.evaluate((n) => Number(sessionStorage.getItem("event-" + n)), name);
    await expect.poll(() => count("new-line")).toBe(1);
    await page.getByText("Xem Sắc phong").click();
    await expect.poll(() => count("award-press")).toBe(1);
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
    await page.locator('[data-open-diploma="khai-mo"]').click();
    await expect(page.locator(".award-press")).toHaveCount(0);
  });

test("10 chứng nhận, tên dài và chế độ giảm chuyển động", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await openTrial(page);
  await page.locator("#btnEnterHome").click();
  await page.locator("[data-phone-nav=seals]").click();
  await page.locator("[data-open-diploma]").first().waitFor();
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open("kiwitravel-p1");
        req.onsuccess = () => {
          const tx = req.result.transaction("trips", "readwrite");
          const store = tx.objectStore("trips");
          const read = store.get("trial");
          read.onsuccess = () => {
            const trip = read.result;
            trip.profiles.p1.name = "Nguyễn Minh An";
            trip.profiles.p2.name = "Đặng Ngọc Hân";
            for (const id of Object.keys(trip.entries)) {
              const e = trip.entries[id];
              e.stampedBy = "p1";
              e.playerStatus.p1 = "passed";
              if (id.startsWith("cu-")) e.ratings = { p1: 5 };
              if (id === "dn-01" || id === "dn-02")
                e.playerStatus.p2 = "failed";
            }
            store.put(trip, "trial");
          };
          tx.oncomplete = () => {
            req.result.close();
            resolve();
          };
          tx.onabort = () => reject(tx.error);
        };
        req.onerror = () => reject(req.error);
      }),
  );
  await page.reload();
  await expect(page.getByText("Sắc phong · 10/10")).toBeVisible();
  const names = new Set();
  for (const button of await page.locator("[data-open-diploma]").all()) {
    await button.click();
    expect(
      await page
        .locator("#diplomaCard")
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe("none");
    const [dl] = await Promise.all([
      page.waitForEvent("download"),
      page.getByText("Lưu ảnh Sắc phong").click(),
    ]);
    const pic = PNG.sync.read(await readFile(await dl.path()));
    expect([pic.width, pic.height]).toEqual([1080, 1080]);
    names.add(dl.suggestedFilename());
    await page.locator("#btnCloseDiploma").click();
  }
  expect(names.size).toEqual(10);
});
