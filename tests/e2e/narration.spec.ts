import { test, expect } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { openTrial } from "./trial";
import catalog from "../../data/hue-narrations.json" with { type: "json" };
import stationData from "../../data/hue-stations.json" with { type: "json" };

const stationAnswers = new Map(
  [
    ...stationData.historicalSites,
    ...Object.values(stationData.extraCategories),
  ].flatMap((b) => b.items.map((i) => [i.id, i.challenge.answerIndex] as const)),
);
const answerOf = (id: string) => stationAnswers.get(id)!;
test("station transcripts are optional and independent of game progress", async ({
  page,
}) => {
  await page.goto("http://localhost:4188");
  await openTrial(page);
  await page.getByText("Mở sổ ấn").click();
  await page.locator("[data-jump-site=dai-noi]").click();
  const manifest = ".voice/release/audio-manifest.json";
  const tracks: { stationId: string; status: string }[] = existsSync(manifest)
    ? JSON.parse(readFileSync(manifest, "utf8")).tracks
    : [];
  for (const id of ["dn-01", "dn-02", "dn-05", "dn-06", "dn-03"]) {
    await page.locator(".route-stop[data-open-item=" + id + "]").click();
    const approved = tracks.some(
      (t) => t.stationId === id && t.status === "approved",
    );
    await expect(page.locator("#sheetContent .station-player")).toHaveCount(
      approved ? 1 : 0,
    );
    const article = catalog.find((a) => a.stationIds.includes(id));
    const box = page.locator("#sheetContent .narration:has(summary)");
    if (article) {
      await box.locator("summary").click();
      await expect(box).toContainText(
        article.chapters
          .find((c) => c.stationId === id)!
          .transcript.slice(0, 40),
      );
      await expect(page.locator("#sheetObsInput")).toBeVisible();
      await expect(page.getByText("Giải mã câu chuyện")).toHaveCount(0);
      await expect(page.getByText("Đáp án chuẩn tại hiện trường")).toHaveCount(
        0,
      );
    } else await expect(box).toHaveCount(0);
    await page.locator("#btnCloseSheet").click();
  }
});
test("mocked media: failed download, retry, offline chapter, reveal, resume and delete", async ({
  page,
  context,
}) => {
  const files = catalog.map((a) => ({
    ...a,
    recording: {
      audioUrl: "/audio/" + a.id + ".v1.mp3",
      version: 1,
      sizeBytes: 10000,
      durationSec: 180,
    },
    chapters: a.chapters.map((c, i) => ({ ...c, startSec: i * 90 })),
  }));
  await page.route(/hue-narrations\.json/, (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: "export default " + JSON.stringify(files),
    }),
  );
  const hits: string[] = [];
  await page.route("**/audio/*.mp3", (route) => {
    hits.push(route.request().url());
    return route.fulfill({
      contentType: "audio/mpeg",
      body: Buffer.alloc(hits.length === 2 ? 1 : 10000),
    });
  });
  await page.addInitScript(() => {
    const proto = HTMLMediaElement.prototype;
    Object.defineProperty(proto, "readyState", { get: () => 4 });
    Object.defineProperty(proto, "currentTime", { writable: true, value: 0 });
    proto.play = async function () {
      this.dispatchEvent(new Event("playing"));
      this.dispatchEvent(new Event("timeupdate"));
    };
    proto.pause = function () {
      this.dispatchEvent(new Event("pause"));
    };
    proto.load = function () {};
  });
  await page.goto("/");
  await openTrial(page);
  await page.getByText("Mở sổ ấn").click();
  await page
    .getByText("Tải thuyết minh", { exact: true })
    .click({ timeout: 6000 });
  await page.getByText("Thử tải lại").click();
  await expect(page.getByText("Đã tải đủ trên máy này.")).toBeVisible();
  expect(hits).toHaveLength(4);
  expect(hits[1]).toBe(hits[3]);
  await context.setOffline(true);
  await page.locator("[data-jump-site=dai-noi]").click();
  const stop = page.locator(".route-stop[data-open-item=dn-06]");
  await stop.click();
  const media = page.locator("audio");
  await expect(media).toHaveAttribute("src", /^blob:/);
  await page.getByText("Nghe từ phần Nhất Thi Họa").click();
  await expect(media).toHaveJSProperty("currentTime", 90);
  await page.getByText("+15 giây").click();
  await media.dispatchEvent("timeupdate");
  await page.locator(`[data-pick-option="${answerOf("dn-06")}"]`).click();
  await page.locator("[data-action=submit-answer]").click();
  await expect(page.getByText("Tạm dừng")).toBeVisible();
  await expect(media).toHaveJSProperty("currentTime", 105);
  await page.locator("#btnCloseSheet").click();
  await stop.click();
  await page.getByText("Nghe tiếp").click();
  await expect(media).toHaveJSProperty("currentTime", 105);
  await page.getByText("Nghe cả bài Điện Thái Hòa").click();
  await expect(media).toHaveJSProperty("currentTime", 0);
  await page.locator("#btnCloseSheet").click();
  await page.locator("#btnPhonePersona").click();
  await page.getByText("Xóa gói audio").click();
  await expect(
    page.getByText("Tải thuyết minh", { exact: true }),
  ).toBeVisible();
});

test("approved station audio stays on the device across sheets", async ({
  page,
}) => {
  const path = ".voice/release/audio-manifest.json";
  test.skip(
    !existsSync(path) ||
      !JSON.parse(readFileSync(path, "utf8")).tracks.some(
        (r: { stationId: string; status: string }) =>
          r.stationId === "dn-01" && r.status === "approved",
      ),
    "Local approved MP3 required",
  );
  await page.setViewportSize({ width: 375, height: 760 });
  await page.goto("http://localhost:4188");
  await openTrial(page);
  await page.getByText("Mở sổ ấn").click();
  await page.locator("[data-jump-site=dai-noi]").click();
  const first = page.locator(".route-stop[data-open-item=dn-01]");
  await first.click();
  const audio = page.locator("audio");
  await expect(audio).not.toHaveAttribute("src", /.+/);
  await page.getByText("Nghe thuyết minh", { exact: true }).click();
  await expect
    .poll(() => audio.evaluate((a) => (a as HTMLAudioElement).currentTime))
    .toBeGreaterThan(0);
  await page.getByLabel("Tốc độ nghe").selectOption("1.25");
  await expect(audio).toHaveJSProperty("playbackRate", 1.25);
  await page.getByText("+10 giây").click();
  await expect(page.locator("#sheetObsInput")).toBeVisible();
  await expect(page.getByText("Đáp án chuẩn tại hiện trường")).toHaveCount(0);
  await page.locator("#btnCloseSheet").click();
  await expect(page.getByText("Tạm dừng")).toBeVisible();
  await page.locator(".route-stop[data-open-item=dn-02]").click();
  await expect(audio).toHaveAttribute("src", /dn-01/);
  await page.getByText("Tạm dừng").click();
  await page.locator("#btnCloseSheet").click();
  await page.getByLabel("Đóng trình nghe").click();
  await page.reload();
  await first.click();
  await page.getByText("Nghe tiếp thuyết minh").click();
  await expect
    .poll(() => audio.evaluate((a) => (a as HTMLAudioElement).currentTime))
    .toBeGreaterThan(9);
  await page.locator(`[data-pick-option="${answerOf("dn-01")}"]`).click();
  await page.locator("[data-action=submit-answer]").click();
  await expect(page.getByText("Tạm dừng")).toBeVisible();
  await audio.evaluate((a) => {
    const el = a as HTMLAudioElement;
    el.currentTime = el.duration - 0.3;
  });
  await expect(audio).not.toHaveAttribute("src", /.+/);
  await expect(
    page.getByText("Nghe thuyết minh", { exact: true }),
  ).toBeVisible();
});

test("offline groups reuse verified tracks and remove only the selected group", async ({
  page,
  context,
}) => {
  const path = ".voice/release/audio-manifest.json";
  test.skip(!existsSync(path), "Local audio required");
  const tracks = JSON.parse(readFileSync(path, "utf8")).tracks.filter(
    (r: { audioUrl: string | null }) => r.audioUrl,
  ) as { audioUrl: string; stationId: string }[];
  const dai = tracks.filter((r) => r.stationId.startsWith("dn-"));
  test.skip(
    !dai.some((r) => r.stationId === "dn-01") ||
      !tracks.some((r) => r.stationId.startsWith("mm-")),
    "Two groups required",
  );
  const urls: string[] = [];
  page.on("request", (req) => {
    if (req.url().endsWith(".mp3")) urls.push(req.url());
  });
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("http://localhost:4188");
  await openTrial(page);
  await page.getByText("Mở sổ ấn").click();
  await expect(page.locator("[data-jump-site=dai-noi]")).toBeVisible();
  const select = page.getByLabel("Gói thuyết minh");
  await select.selectOption("dai-noi");
  await expect(select).toHaveValue("dai-noi");
  expect(urls).toHaveLength(0);
  const download = page.getByRole("button", {
    name: "Tải thuyết minh",
    exact: true,
  });
  const complete = page.getByText("Đã tải đủ trên máy này.");
  await download.click();
  await expect(complete).toBeVisible({ timeout: 15000 });
  expect(urls).toHaveLength(dai.length);
  await select.selectOption("all");
  await download.click();
  await expect(complete).toBeVisible({ timeout: 25000 });
  expect(urls).toHaveLength(tracks.length);
  expect(new Set(urls).size).toBe(tracks.length);
  await select.selectOption("minh-mang");
  await page.getByText("Xóa gói audio").click();
  await expect(download).toBeVisible();
  await select.selectOption("dai-noi");
  await expect(complete).toBeVisible();
  await page.reload();
  await context.setOffline(true);
  await page.locator("[data-jump-site=dai-noi]").click();
  await page.locator(".route-stop[data-open-item=dn-01]").click();
  await page.getByText("Nghe thuyết minh", { exact: true }).click();
  await expect(page.locator("audio")).toHaveAttribute("src", /^blob:/);
  await expect
    .poll(() =>
      page
        .locator("audio")
        .evaluate((a) => (a as HTMLAudioElement).currentTime),
    )
    .toBeGreaterThan(0);
});
