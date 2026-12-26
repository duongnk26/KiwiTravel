import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createServer } from "node:http";
import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import type { Client } from "pg";
import { expect, type Page } from "@playwright/test";
import sharp from "sharp";

// Exercise the real S3 client and Sharp without contacting a deployed bucket.
export async function localStore(ctx: TestContext) {
  const files = Object.assign(new Map<string, Buffer>(), {
    unavailable: false,
  });
  const server = createServer(async (req, res) => {
    if (files.unavailable) {
      res.writeHead(403).end("<Error><Code>AccessDenied</Code></Error>");
      return;
    }
    const key = new URL(req.url!, "http://localhost").pathname;
    if (key === "/memories/" || key === "/memories") {
      const entries = [...files]
        .map(
          ([path, file]) =>
            `<Contents><Key>${path.slice("/memories/".length)}</Key><Size>${file.length}</Size></Contents>`,
        )
        .join("");
      res.setHeader("Content-Type", "application/xml");
      res.end(
        `<ListBucketResult><IsTruncated>false</IsTruncated>${entries}</ListBucketResult>`,
      );
    } else if (req.method === "PUT") {
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c);
      files.set(key, Buffer.concat(chunks));
      res.end();
    } else if (req.method === "DELETE") {
      files.delete(key);
      res.writeHead(204).end();
    } else if (files.has(key)) {
      res.setHeader("Content-Type", "image/jpeg");
      res.end(files.get(key));
    } else res.writeHead(404).end("<Error><Code>NoSuchKey</Code></Error>");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  ctx.after(() => {
    server.close();
  });
  const addr = server.address();
  assert(addr && typeof addr !== "string");
  process.env.PHOTO_ENDPOINT = "http://127.0.0.1:" + addr.port;
  process.env.PHOTO_KEY = "test";
  process.env.PHOTO_SECRET = "test";
  return files;
}

export async function fullAlbum(
  db: Client,
  page: Page,
  trip: string,
  stations: string[],
  files: Map<string, Buffer>,
) {
  const totalPhotos = stations.length * 2;
  assert.equal(files.size, 0);
  await db.query(
    `INSERT INTO station_progress(trip,station,state)
      SELECT $1,station,jsonb_build_object('stationId',station,'notes','{}'::jsonb,'stampedBy','p1','playerStatus','{"p1":"passed","p2":"pending"}'::jsonb)
      FROM unnest($2::text[]) station ON CONFLICT (trip,station) DO UPDATE SET state=excluded.state`,
    [trip, stations],
  );
  const { rows } = await db.query(
    `INSERT INTO photos(trip,slot,station,id)
    SELECT trip,slot,station,gen_random_uuid() FROM station_progress CROSS JOIN (VALUES ('p1'),('p2')) AS players(slot)
    WHERE trip=$1 RETURNING slot,station,id`,
    [trip],
  );
  assert.equal(rows.length, totalPhotos);
  await db.query(
    "UPDATE photos SET visit_day=CASE slot WHEN 'p1' THEN 1 ELSE 2 END WHERE trip=$1 AND station IN ('mm-01','cu-01')",
    [trip],
  );
  const original = await sharp("icons/original.png")
    .resize(1280, 1280)
    .jpeg({ quality: 80 })
    .toBuffer();
  const small = await sharp(original)
    .resize(400, 400)
    .jpeg({ quality: 76 })
    .toBuffer();
  for (const pin of rows) {
    const key = "/memories/" + trip + "/" + pin.slot + "/" + pin.id;
    files.set(key + ".jpg", original);
    files.set(key + ".thumb.jpg", small);
  }
  const extra =
    "/memories/" + trip + "/p1/" + crypto.randomUUID() + ".thumb.jpg";
  files.set(extra, small);
  const { stdout } = await promisify(execFile)(
    process.execPath,
    ["scripts/audit-photos.mjs"],
    {
      env: { ...process.env, DATABASE_URL_UNPOOLED: process.env.DATABASE_URL },
    },
  );
  const audit = JSON.parse(stdout);
  assert.deepEqual(audit.unmatched, [extra.slice("/memories/".length)]);
  assert.deepEqual(audit.missing, []);
  files.delete(extra);
  await db.query("UPDATE trips SET revision=revision+1 WHERE id=$1", [trip]);
  await page.reload();
  await page.locator("[data-online=true] [data-phone-nav=recap]").click();
  await expect(page.locator("#btnAlbum")).toContainText(`${totalPhotos} ảnh`);
  let active = 0,
    peak = 0,
    thumbs = 0,
    large = 0,
    bytes = 0;
  let rejectNext = false;
  let holdNext = false;
  let release!: () => void;
  const barrier = new Promise<void>((resolve) => {
    release = resolve;
  });
  let held = false;
  let lastId = "";
  await page.route("**/api/photos", async (route) => {
    const { op } = route.request().postDataJSON();
    if (op === "thumb") {
      if (rejectNext) {
        rejectNext = false;
        return route.fulfill({ status: 503, json: { error: "Lỗi ảnh nhỏ" } });
      }
      thumbs++;
      peak = Math.max(peak, ++active);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
    if (op === "get") {
      large++;
      lastId = route.request().postDataJSON().id;
      if (holdNext) {
        holdNext = false;
        held = true;
        await barrier;
        await route.fulfill({ json: { jpeg: small.toString("base64") } });
        held = false;
        return;
      }
    }
    const response = await route.fetch();
    const body = await response.body();
    bytes += body.length;
    if (op === "thumb") active--;
    await route.fulfill({ response });
  });
  await page.locator("#btnAlbum").click();
  await expect(page.locator("dialog figure")).toHaveCount(totalPhotos);
  await expect(page.locator("dialog figure img").first()).toBeVisible();
  await expect(page.locator("dialog figure img").nth(3)).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect.poll(() => active).toBe(0);
  assert.equal(large, 0);
  assert(bytes >= thumbs * small.toString("base64").length);
  assert(thumbs > 0 && thumbs < totalPhotos && peak <= 3);
  assert(
    await page
      .locator("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  );
  console.log({
    thumbs,
    peak,
    large,
    bytes,
    originalBytes: totalPhotos * original.length,
    thumbBytes: totalPhotos * small.length,
  });
  const filter = page.getByRole("group", { name: "Lọc theo ngày" });
  await filter.getByText("Ngày 1").click();
  await expect(page.locator("dialog figure")).toHaveCount(2);
  await page.locator("dialog figure .frame").first().click();
  await expect(page.locator(".photo-viewer")).toContainText("Ngày 1 · 1 / 2");
  await page.getByText("Ảnh sau", { exact: true }).click();
  await expect(page.locator(".photo-viewer")).toContainText("Ngày 1 · 2 / 2");
  await page.keyboard.press("Escape");
  await filter.getByText("Chưa phân ngày").click();
  await expect(page.locator("dialog figure")).toHaveCount(totalPhotos - 4);
  await filter.getByText("Tất cả").click();
  await page.getByText("Sổ hành trình", { exact: true }).click();
  await expect(page.locator(".photo-album section > h3")).toHaveText([
    "Ngày 1",
    "Ngày 2",
    "Chưa phân ngày",
  ]);
  await page.getByText("Lưới ảnh", { exact: true }).click();
  await expect(page.locator(".photo-row")).toHaveCount(stations.length);
  await page.waitForLoadState("networkidle");
  await expect.poll(() => active).toBe(0);
  const previousLarge = large;
  rejectNext = true;
  await page
    .locator("dialog figure button.frame")
    .last()
    .scrollIntoViewIfNeeded();
  const retry = page.getByText("Thử lại ảnh nhỏ");
  await retry.waitFor();
  const failedTile = page
    .locator("dialog figure")
    .filter({ hasText: "Mở ảnh lớn" });
  const label = await failedTile.locator(".frame").getAttribute("aria-label");
  assert(label);
  const scroll = () =>
    page.locator(".photo-album").evaluate((el) => el.scrollTop);
  await failedTile.locator(".frame").scrollIntoViewIfNeeded();
  const position = await scroll();
  assert(position > 0);
  await failedTile.locator(".frame").click();
  await expect(page.locator('dialog img:not([alt=""])')).toBeVisible();
  assert.equal(large, previousLarge + 1);
  await page.getByText("Đóng ảnh").click();
  await expect(failedTile.locator(".frame")).toBeFocused();
  assert.equal(await scroll(), position);
  await retry.click();
  await expect(retry).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: label, exact: true }).locator("img"),
  ).toBeVisible();
  await expect(
    page.locator("dialog figure").last().locator("img"),
  ).toBeVisible();
  await expect.poll(() => active).toBe(0);

  const frames = page.locator("figure .frame");
  const viewer = page.locator(".photo-viewer");
  const last = frames.last();
  await last.scrollIntoViewIfNeeded();
  const before = await scroll();
  holdNext = true;
  await last.click();
  await expect.poll(() => held).toBe(true);
  await expect(viewer).toContainText(`${totalPhotos} / ${totalPhotos}`);
  await expect(viewer.getByText("Ảnh sau")).toBeDisabled();
  const box = await viewer.locator(".photo-stage").boundingBox();
  assert(box);
  for (let i = 0; i < 2; i++) {
    await page.mouse.move(box.x + 30, box.y + 50);
    await page.mouse.down();
    await page.mouse.move(box.x + 160, box.y + 50);
    await page.mouse.up();
  }
  await expect(viewer).toContainText(`${totalPhotos - 2} / ${totalPhotos}`);
  const expected = await frames.nth(totalPhotos - 3).getAttribute("aria-label");
  await expect(viewer.locator("img")).toHaveAttribute(
    "alt",
    expected!.slice("Xem · ".length),
  );
  release();
  await expect.poll(() => held).toBe(false);
  await expect
    .poll(() =>
      viewer
        .locator("img")
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBe(1280);
  await viewer.getByText("Ảnh sau").click();
  await expect(viewer).toContainText(`${totalPhotos - 1} / ${totalPhotos}`);
  await expect(viewer.locator("img")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(last).toBeFocused();
  assert.equal(await scroll(), before);

  await last.click();
  await expect(viewer.locator("img")).toBeVisible();
  const removed = lastId;
  await db.query("UPDATE photos SET deleted=true WHERE trip=$1 AND id=$2", [
    trip,
    removed,
  ]);
  await viewer.getByText("Làm mới").click();
  await expect(viewer).toContainText(`/ ${totalPhotos - 1}`);
  await expect(viewer.locator("img")).toBeVisible();
  assert.notEqual(lastId, removed);
  console.log("Photo viewer swipe + stale response + focus + refresh OK");
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await page.keyboard.press("Escape");
  const day = page
    .locator("#phoneBody article")
    .filter({ hasText: "Ngày 1" })
    .first();
  await day.locator("figure button").first().click();
  await expect(viewer.locator("img")).toBeVisible();
  await viewer.getByText("Mở trạm →").click();
  await expect(page.locator("#btnCloseSheet")).toBeVisible();
  await page.locator("#btnCloseSheet").click();
  await day.getByText(/Xem sổ ảnh/).click();
  await expect(filter.getByText("Ngày 1")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator(".day-journal").getByText("Mở trạm →").first().click();
  await expect(page.locator("#btnCloseSheet")).toBeVisible();
  await page.unrouteAll({ behavior: "wait" });
}
