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
  const files = new Map<string, Buffer>();
  const server = createServer(async (req, res) => {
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
  assert.equal(rows.length, 158);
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
  await expect(page.locator("#btnAlbum")).toContainText("158 ảnh");
  let active = 0,
    peak = 0,
    thumbs = 0,
    large = 0,
    bytes = 0;
  let rejectNext = false;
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
    if (op === "get") large++;
    const response = await route.fetch();
    const body = await response.body();
    bytes += body.length;
    if (op === "thumb") active--;
    await route.fulfill({ response });
  });
  await page.locator("#btnAlbum").click();
  await expect(page.locator("dialog figure")).toHaveCount(158);
  await expect(page.locator("dialog figure img").first()).toBeVisible();
  await expect(page.locator("dialog figure img").nth(5)).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect.poll(() => active).toBe(0);
  assert.equal(large, 0);
  assert(bytes >= thumbs * small.toString("base64").length);
  assert(thumbs > 0 && thumbs < 158 && peak <= 3);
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
    originalBytes: 158 * original.length,
    thumbBytes: 158 * small.length,
  });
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
  await failedTile.locator(".frame").click();
  await expect(page.locator('dialog img:not([alt=""])')).toBeVisible();
  assert.equal(large, 1);
  await page.getByText("Thu nhỏ").click();
  await retry.click();
  await expect(retry).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: label, exact: true }).locator("img"),
  ).toBeVisible();
  await expect(
    page.locator("dialog figure").last().locator("img"),
  ).toBeVisible();
  await expect.poll(() => active).toBe(0);
}
