import { localStore, fullAlbum } from "./photoStore.js";
import test from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { chromium, webkit, expect } from "@playwright/test";
import { preview as viteServer } from "vite";
import stationData from "../data/hue-stations.json" with { type: "json" };

const stationAnswers = new Map(
  [
    ...stationData.historicalSites,
    ...Object.values(stationData.extraCategories),
  ].flatMap((b) => b.items.map((i) => [i.id, i.challenge.answerIndex] as const)),
);
const answerOf = (id: string) => stationAnswers.get(id)!;

test("paired trips, private notes, races, recovery and browser sync", async (ctx) => {
  const files = process.env.PHOTO_ENDPOINT ? null : await localStore(ctx);
  const url = new URL(process.env.DATABASE_URL_UNPOOLED!);
  const schema = "test_" + crypto.randomUUID().replaceAll("-", "");
  const db = new pg.Client({ connectionString: url.href });
  await db.connect();
  await db.query("CREATE SCHEMA " + schema);
  ctx.after(async () => {
    await db.query("DROP SCHEMA " + schema + " CASCADE");
    await db.end();
  });
  await db.query("SET search_path TO " + schema);
  await db.query(await readFile("migrations/001.sql", "utf8"));
  await db.query(await readFile("migrations/002.sql", "utf8"));
  await db.query(await readFile("migrations/003.sql", "utf8"));
  const migration = await readFile("migrations/004.sql", "utf8");
  const migration5 = await readFile("migrations/005.sql", "utf8");
  const sample = (await db.query("INSERT INTO trips(content) VALUES('0.5.0') RETURNING id")).rows[0].id;
  await db.query("INSERT INTO station_progress VALUES($1,'bt-03',$2)", [sample, { stampedBy: "p1" }]);
  await db.query(migration);
  await db.query(migration);
  const upgraded = await db.query("SELECT content, revision, state FROM trips JOIN station_progress ON trip=id WHERE id=$1", [sample]);
  assert.deepEqual(upgraded.rows, [{content: "0.6.0", revision: 2, state: {stampedBy: "p1"}}]);
  await db.query(migration5);
  await db.query(migration5);
  const upgraded5 = await db.query("SELECT content, revision, state FROM trips JOIN station_progress ON trip=id WHERE id=$1", [sample]);
  assert.deepEqual(upgraded5.rows, [{content: "0.7.0", revision: 3, state: {stampedBy: "p1"}}]);
  await db.query("DELETE FROM trips WHERE id=$1", [sample]);
  url.searchParams.set("options", "-c search_path=" + schema);
  process.env.DATABASE_URL = url.href;
  const { default: handler } = await import("../server/handler.js");
  const server = createServer(handler);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  ctx.after(() => {
    server.close();
  });
  const addr = server.address();
  assert(addr && typeof addr !== "string");
  const origin = "http://127.0.0.1:" + addr.port;
  function device() {
    let cookie = "",
      identity = "";
    async function call(path: string, payload?: object, status = 200) {
      const response = await fetch(origin + "/api/" + path, {
        method: path === "profile" ? "PATCH" : payload ? "POST" : "GET",
        headers: {
          cookie,
          origin,
          "x-trip": identity,
          "content-type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const c = response.headers.get("set-cookie");
      if (c) cookie = c.split(";")[0];
      assert.equal(response.status, status, path + " " + response.status);
      if (status === 204) return;
      const value = await response.json();
      if (value.tripId) identity = value.tripId + ":" + value.active;
      return value;
    }
    return call;
  }
  const profile = { name: "Minh", char: "nam-nguthan" };
  const a = device(),
    b = device(),
    c = device();
  const firstDevice = device();
  const initial = await firstDevice("trips", profile);
  const { tripId } = await firstDevice("session");
  await db.query("UPDATE trips SET created=now()-interval '25 hours' WHERE id=$1", [tripId]);
  assert.equal((await firstDevice("session")).tripId, tripId);
  const { code } = await a("recover", initial);
  await firstDevice("session", undefined, 401);
  assert.equal((await a("session")).tripId, tripId);
  const first = await a("invites", {});
  const invite = await a("invites", {});
  await b("join", { ...first, profile }, 403);
  await b("join", { ...invite, profile });
  await b("session");
  await a("profile", { ...profile, startDate: "2026-02-29" }, 400);
  await a("profile", { ...profile, startDate: "2026-02-28" });
  assert.equal((await b("session")).startDate, "2026-02-28");
  await c("join", { ...invite, profile }, 403);
  await c("session", undefined, 401);
  const op = (
    action: string,
    stationId = "mm-01",
    value?: string | number,
  ) => ({ operationId: crypto.randomUUID(), action, stationId, value });
  await a("actions", { ...op("answer", "mm-01", 0), playerId: "p2" }, 400);
  await a("actions", op("answer", "mm-01", 4), 400);
  await a("actions", op("answer", "mm-01", -1), 400);
  const note = op("save_note", "mm-01", "riêng tư");
  assert.deepEqual(await a("actions", note), await a("actions", note));
  assert(!JSON.stringify(await b("session")).includes("riêng tư"));
  await a("actions", op("rate_food", "mm-01", 3), 400);
  for (let n = 1; n <= 12; n++) {
    const food = "cu-" + String(n).padStart(2, "0");
    await Promise.all([
      a("actions", op("rate_food", food, 5)),
      b("actions", op("rate_food", food, 2)),
    ]);
  }
  await a("actions", op("rate_food", "cu-01", 4));
  for (const read of [a, b]) {
    const { personal } = await read("session");
    const votes = personal.filter(
      (p: { rating: number | null }) => p.rating !== null,
    );
    assert.equal(votes.length, 24);
    for (const vote of votes)
      assert.equal(
        vote.rating,
        vote.slot === "p2" ? 2 : vote.station === "cu-01" ? 4 : 5,
      );
  }
  // Single wrong hides partner's choice on rescuing player's session
  const mm04Right = answerOf("mm-04");
  await a("actions", op("answer", "mm-04", (mm04Right + 1) % 4));
  assert.equal((await b("session")).entries["mm-04"].choices?.p1, undefined);
  assert.equal(
    (await a("session")).entries["mm-04"].choices?.p1,
    (mm04Right + 1) % 4,
  );
  // Concurrent right answers on mm-01 -> exactly 1 winner, 1 conflict
  const r = await Promise.allSettled([
    a("actions", op("answer", "mm-01", answerOf("mm-01"))),
    b("actions", op("answer", "mm-01", answerOf("mm-01"))),
  ]);
  assert.equal(r.filter((v) => v.status === "fulfilled").length, 1);
  assert(r.some((v) => v.status === "rejected" && v.reason.actual === 409));
  // Both wrong on mm-02 -> locked
  const mm02Wrong = (answerOf("mm-02") + 1) % 4;
  await Promise.all([
    a("actions", op("answer", "mm-02", mm02Wrong)),
    b("actions", op("answer", "mm-02", mm02Wrong)),
  ]);
  await c("photos", { op: "list" }, 401);
  if (process.env.PHOTO_ENDPOINT) {
    const sharp = (await import("sharp")).default;
    const jpeg = (
      await sharp({
        create: { width: 960, height: 480, channels: 3, background: "blue" },
      })
        .withExif({ IFD0: { Artist: "Private" } })
        .jpeg()
        .toBuffer()
    ).toString("base64");
    const id = crypto.randomUUID(),
      pin = { op: "put", station: "mm-02", id, jpeg };
    await a("photos", { ...pin, station: "mm-03" }, 409);
    await a("photos", { ...pin, jpeg: "abcd" }, 400);
    await db.query(
      "insert into photos(trip,slot,station,id) select $1,'p1','quota-'||n,gen_random_uuid() from generate_series(1,3000) n",
      [tripId],
    );
    await a("photos", pin, 507);
    await db.query("delete from photos where station like 'quota-%'");
    if (files) {
      files.unavailable = true;
      try {
        await a("photos", pin, 500);
        assert.deepEqual(await a("photos", { op: "list" }), []);
        await b("actions", op("save_note", "mm-03", "Chơi tiếp"));
      } finally {
        files.unavailable = false;
      }
    }
    await a("photos", pin);
    try {
      const outsider = device();
      await outsider("trips", profile);
      const foreign = await outsider("session");
      await db.query("update trips set status='active' where id=$1", [
        foreign.tripId,
      ]);
      assert.deepEqual(await outsider("photos", { op: "list" }), []);
      await outsider("photos", { op: "get", id }, 404);
      await outsider("photos", { op: "thumb", id }, 404);
      await db.query("delete from trips where id=$1", [foreign.tripId]);
      await db.query(
        "update station_progress set state=jsonb_set(state,'{playerStatus,p2}',to_jsonb('pending'::text)) where station='mm-02' and trip=$1",
        [tripId],
      );
      await b("photos", { op: "get", id }, 404);
      await b("photos", { op: "thumb", id }, 404);
      assert.deepEqual(await b("photos", { op: "list" }), []);
      await db.query(
        "update station_progress set state=jsonb_set(state,'{playerStatus,p2}',to_jsonb('failed'::text)) where station='mm-02' and trip=$1",
        [tripId],
      );
      await a("photos", pin);
      assert.equal((await b("photos", { op: "list" })).length, 1);
      await b("photos", { op: "delete", id }, 404);
      assert.equal((await b("photos", { op: "list" }))[0].visitDay, null);
      const change = { op: "day", id, visitDay: 4 };
      await b("photos", change, 404);
      await a("photos", { ...change, visitDay: 5 }, 400);
      await a("photos", change);
      await a("photos", pin);
      assert.equal((await b("photos", { op: "list" }))[0].visitDay, 4);
      await a("photos", { ...change, visitDay: null });
      assert.equal((await b("photos", { op: "list" }))[0].visitDay, null);
      const key = "/memories/" + tripId + "/p1/" + id + ".thumb.jpg";
      if (files) assert(files.delete(key));
      const thumb = await b("photos", { op: "thumb", id });
      const meta = await sharp(Buffer.from(thumb.jpeg, "base64")).metadata();
      assert.deepEqual(
        [meta.width, meta.height, meta.format, meta.exif],
        [400, 200, "jpeg", undefined],
      );
      if (files) assert(files.has(key));
      const file = await b("photos", { op: "get", id });
      assert.equal(
        (await sharp(Buffer.from(file.jpeg, "base64")).metadata()).exif,
        undefined,
      );
    } finally {
      await a("photos", { op: "delete", id });
    }
    await b("photos", { op: "get", id }, 404);
    await b("photos", { op: "thumb", id }, 404);
    if (files) assert.equal(files.size, 0);
    await a("photos", pin, 409);
  }
  const state = await b("session");
  assert.deepEqual(state.entries["mm-02"].playerStatus, {
    p1: "failed",
    p2: "failed",
  });
  await b(
    "state?trip=" + tripId + "&slot=p2&since=" + state.revision,
    undefined,
    204,
  );
  await c("recover", { code });
  await a("session", undefined, 401);
  await a("photos", { op: "list" }, 401);
  await a("recover", { code }, 403);
  assert.equal((await c("session")).tripId, tripId);
  await a("trips", profile);
  assert.equal((await a("session")).entries, null);
  const expired = await a("invites", {});
  await db.query("update invites set expires=now()-interval '1 minute'");
  await device()("join", { ...expired, profile }, 403);
  if (!process.env.PHOTO_ENDPOINT) await device()("trips", profile);
  await device()("trips", profile, 429);
  await db.query("delete from rate_limits");
  console.log("API OK");
  const inFlight = new Set<Promise<void>>();
  const vite = await viteServer({
    configFile: false,
    build: { outDir: "dist" },
    preview: { port: 5197, host: "127.0.0.1" },
    plugins: [
      {
        name: "pair-test",
        configurePreviewServer(v) {
          v.middlewares.use((req, res, next) => {
            if (!req.url?.startsWith("/api/")) return next();
            const request = handler(req, res);
            inFlight.add(request);
            void request.finally(() => inFlight.delete(request));
          });
        },
      },
    ],
  });

  ctx.after(() => vite.close());
  const browser = await chromium.launch(),
    second = await webkit.launch();
  ctx.after(async () => {
    await browser.close();
    await second.close();
  });
  const left = await (
      await browser.newContext({ viewport: { width: 320, height: 740 } })
    ).newPage(),
    right = await (
      await second.newContext({ viewport: { width: 390, height: 740 } })
    ).newPage();
  for (const page of [left, right]) {
    page.setDefaultTimeout(12000);
    page.on("pageerror", (e) => console.log(e.message));
  }
  await left.goto(vite.resolvedUrls!.local[0]);
  await left.getByText("Tạo chuyến mới").click();
  await left.getByLabel("Tên của bạn").fill("Minh");
  // Send on day 3, after taking the photo on day 2 in Vietnam.
  const today = Date.now();
  const localDate = (ago: number) =>
    new Date(today + 7 * 3600000 - ago * 86400000).toISOString().slice(0, 10);
  await left.getByLabel(/Ngày khởi hành/).fill(localDate(2));
  await left.getByRole("button", { name: "Tạo chuyến", exact: true }).click();
  await left.getByText("Tôi đã lưu mã").click();
  await right.goto(vite.resolvedUrls!.local[0]);
  await right.getByText("Tạo chuyến mới").waitFor();
  const documentBeforeInvite = await right.evaluateHandle(() => document);
  await right.goto(await left.getByLabel("Liên kết mời").inputValue());
  await right.getByText("Minh mời bạn cùng khám phá Huế.").waitFor();
  assert(await documentBeforeInvite.evaluate((doc) => doc === document));
  assert.equal(new URL(right.url()).hash, "");
  await right.getByLabel("Tên của bạn").fill("An");
  await right.getByRole("button", { name: "Tham gia", exact: true }).click();
  await right.getByText("Tôi đã lưu mã").click();
  for (const page of [left, right]) {
    await page.locator("[data-online=true] [data-jump-site=minh-mang]").click();
    await page.locator("[data-history-mode=bingo]").click();
    await page.locator(".bingo-cell").first().click();
  }
  const mm01Right = answerOf("mm-01");
  await left.locator("#sheetObsInput").fill("Ghi chú của Minh");
  await left
    .locator(`[data-pick-option="${(mm01Right + 1) % 4}"]`)
    .click();
  await left.locator("[data-action=submit-answer]").click();
  await expect(right.locator("#sheetContent")).toContainText("Đến lượt bạn cứu ô", {
    timeout: 10000,
  });
  await expect(right.locator("#sheetObsInput")).toHaveValue("");
  await expect(right.getByText("Đáp án chuẩn tại hiện trường")).toHaveCount(0);
  await expect(
    right.locator("[data-pick-option]:not([disabled])"),
  ).toHaveCount(4);
  await right.locator(`[data-pick-option="${mm01Right}"]`).click();
  await right.locator("[data-action=submit-answer]").click();
  await expect(left.locator("#sheetContent")).toContainText("An", {
    timeout: 10000,
  });
  await expect(right.locator(".sync-chip")).toHaveCount(0, { timeout: 15000 });
  if (process.env.PHOTO_ENDPOINT) {
    await left.context().setOffline(true);
    await left.clock.setFixedTime(today - 86400000);
    await left.locator("#btnTogglePhoto").click();
    const sharp = (await import("sharp")).default;
    const buffer = await sharp("icons/icon-192.png")
      .withExif({
        IFD2: {
          DateTimeOriginal: localDate(1).replaceAll("-", ":") + " 00:01:00",
        },
      })
      .jpeg()
      .toBuffer();
    await left
      .locator("dialog input")
      .setInputFiles({ name: "hue.jpg", mimeType: "image/jpeg", buffer });
    await expect(
      left.getByLabel("Ngày tham quan", { exact: true }),
    ).toHaveValue("2");
    await expect(left.getByText("Gợi ý theo ngày chụp · Ngày 2")).toBeVisible();
    await left.getByLabel("Ngày tham quan", { exact: true }).selectOption("1");
    await left.getByText("Ghim ảnh", { exact: true }).click();
    await expect(left.locator("figure select")).toHaveValue("1");
    // Simulate a queued JPEG from P6.3 before upgrading the offline client.
    await left.evaluate(
      () =>
        new Promise<void>((resolve, reject) => {
          const open = indexedDB.open("soan-photos");
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const db = open.result;
            const tx = db.transaction("uploads", "readwrite");
            const store = tx.objectStore("uploads");
            const list = store.getAll();
            list.onsuccess = () => {
              const pin = list.result[0];
              // Another trip left a pending upload in this browser.
              store.put({
                ...pin,
                id: crypto.randomUUID(),
                owner: crypto.randomUUID() + ":p1",
              });
              delete pin.visitDay;
              store.put(pin);
            };
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onabort = () => reject(tx.error);
          };
        }),
    );
    await left.reload();
    await left.locator("[data-online=true] [data-jump-site=minh-mang]").click();
    await left.locator("[data-history-mode=bingo]").click();
    await left.locator(".bingo-cell").first().click();
    await left.locator("#btnTogglePhoto").click();
    await expect(left.locator("figure select")).toHaveValue("");
    await left.locator("dialog .frame").click();
    await expect(left.locator(".photo-viewer")).toContainText("Chưa phân ngày");
    await expect(left.locator(".photo-viewer img")).toBeVisible();
    await left.keyboard.press("Escape");
    await left.locator("figure select").selectOption("2");
    await expect(left.locator("figure select")).toHaveValue("2");
    await left.getByText(/Chờ gửi ·/).waitFor();
    await left.getByRole("button", { name: "Đóng", exact: true }).click();
    await left.locator("#btnCloseSheet").click();
    await left.locator("#btnPhonePersona").click();
    await left.locator("summary").click();
    const exported = left.waitForEvent("download");
    await left.getByText("Xuất bản sao cá nhân").click();
    const json = await readFile(await (await exported).path(), "utf8");
    assert.equal(JSON.parse(json).trip.active, "p1");
    assert.doesNotMatch(json, /"jpeg"|"uploads"|"photos"|data:image|\/9j\//);
    await left.reload();
    await left.locator("[data-online=true] [data-jump-site=minh-mang]").click();
    await left.locator("[data-history-mode=bingo]").click();
    await left.locator(".bingo-cell").first().click();
    await left.locator("#btnTogglePhoto").click();
    await left.getByText(/Chờ gửi ·/).waitFor();
    await left.locator("dialog .frame").click();
    const offlineViewer = left.locator(".photo-viewer");
    await expect(offlineViewer.locator("img")).toBeVisible();
    await expect(offlineViewer).toContainText(
      "Minh · Ngày 2 · Chờ gửi · 1 / 1",
    );
    await expect(offlineViewer.getByText("Ảnh trước")).toBeDisabled();
    await expect(offlineViewer.getByText("Ảnh sau")).toBeDisabled();
    assert(
      await offlineViewer.evaluate(
        (el) =>
          el.clientWidth === innerWidth &&
          el.clientHeight === innerHeight &&
          el.scrollWidth === el.clientWidth &&
          el.scrollHeight === el.clientHeight &&
          getComputedStyle(el.querySelector("img")!).objectFit === "contain",
      ),
    );
    await left.keyboard.press("Escape");
    await expect(left.locator("dialog .frame")).toBeFocused();
    const attempts: string[] = [];
    await left.route("**/api/photos", async (route) => {
      const body = route.request().postDataJSON();
      if (body.op !== "put") return route.continue();
      attempts.push(body.id);
      if (attempts.length > 1) return route.continue();
      // The server committed the upload but the client never received the reply.
      const response = await route.fetch();
      assert.equal(response.status(), 200);
      await route.abort("connectionreset");
    });
    await left.clock.setFixedTime(today);
    await left.context().setOffline(false);
    await left.getByText(/Chờ gửi ·/).waitFor({ state: "hidden" });
    await left.locator("dialog .frame img").waitFor();
    await left.getByText("Làm mới và gửi lại").click();
    await expect.poll(() => attempts.length).toBe(2);
    assert.equal(attempts[0], attempts[1]);
    await expect(left.getByText("Làm mới và gửi lại")).toBeEnabled();
    await left.unroute("**/api/photos");
    await expect(left.locator("dialog .frame")).toHaveCount(1);
    await left.locator("dialog .frame").click();
    await left.locator("dialog img[alt]:not([alt=''])").waitFor();
    await right.locator("#btnTogglePhoto").click();
    await right.locator("dialog .frame img").waitFor();
    await right.locator("dialog .frame").click();
    await right.locator("dialog img[alt]:not([alt=''])").waitFor();

    await expect(right.getByText("Xóa ảnh")).toHaveCount(0);
    await expect(right.locator(".photo-viewer")).toContainText("Ngày 2");
    await left.getByText("Đóng ảnh").click();
    await left.locator("figure select").selectOption("4");
    await expect(left.locator("figure select")).toHaveValue("4");
    await right.getByText("Làm mới", { exact: true }).click();
    await expect(right.locator(".photo-viewer")).toContainText("Ngày 4");
    left.once("dialog", (d) => d.accept());
    await left.getByText("Xóa ảnh").click();
    await left.getByText("Chưa có ảnh ghim.").waitFor();
    await left.getByRole("button", { name: "Đóng", exact: true }).click();
    await right.getByText("Làm mới", { exact: true }).click();
    await right.getByText("Chưa có ảnh ghim.").waitFor();
    await expect(right.locator("dialog img")).toHaveCount(0);
    await left.locator("#btnTogglePhoto").click();
    const pair = [left, right];
    await Promise.all(
      pair.map(async (page) => {
        await page.locator("dialog input").setInputFiles({
          name: "pair.jpg",
          mimeType: "image/jpeg",
          buffer,
        });
        await page.getByText("Ghim ảnh", { exact: true }).waitFor();
      }),
    );
    await Promise.all(
      pair.map((page) => page.getByText("Ghim ảnh", { exact: true }).click()),
    );
    await Promise.all(pair.map((page) => page.getByText("Xóa ảnh").waitFor()));
    for (const page of pair) {
      await page.getByText("Làm mới và gửi lại").click();
      await expect(page.locator("dialog .frame img")).toHaveCount(2);
      await expect(page.locator("figure strong")).toHaveText(["Minh", "An"]);
      await expect(page.getByText("Xóa ảnh")).toHaveCount(1);
    }
    await left.getByRole("button", { name: "Đóng", exact: true }).click();
    await left.context().setOffline(true);
    await left.locator("#btnTogglePhoto").click();
    await expect(left.getByText("Thử lại ảnh nhỏ")).toHaveCount(2);
    await expect(left.locator("dialog img")).toHaveCount(0);
    const cached = await left.evaluate(async () => {
      const keys = await caches.keys();
      const entries = await Promise.all(
        keys.map(async (k) => (await caches.open(k)).keys()),
      );
      return entries.flat().map((req) => new URL(req.url).pathname);
    });
    assert(cached.includes("/"));
    assert(
      !cached.some(
        (path) => path.startsWith("/api/") || path.includes("/memories/"),
      ),
    );
    await left.context().setOffline(false);
    await left.getByText("Thử lại ảnh nhỏ").first().click();
    await expect(left.locator("dialog .frame img").first()).toBeVisible();
    for (const page of pair) {
      page.once("dialog", (d) => d.accept());
      await page.getByText("Xóa ảnh").click();
      await expect(page.getByText("Xóa ảnh")).toHaveCount(0);
    }
    await left.getByText("Làm mới và gửi lại").click();
    await left.getByText("Chưa có ảnh ghim.").waitFor();
    await left.getByRole("button", { name: "Đóng", exact: true }).click();
    console.log("Photo offline + sync + concurrent pins + cache + delete OK");
  }
  await right.reload();
  await right.locator("[data-online=true] [data-jump-site=minh-mang]").click();
  await right.locator("[data-history-mode=bingo]").click();
  await expect(right.locator(".bingo-cell").first()).toContainText("An");
  for (const index of [1, 2]) {
    const [first, last] = (index === 1 ? [left, right] : [right, left]).map(
      (p) => p.context().pages()[0],
    );
    const winner = index === 1 ? "Minh" : "An";
    for (const page of [first, last]) {
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await page.context().setOffline(true);
      await page.reload();
      await page
        .locator("[data-online=true] [data-jump-site=minh-mang]")
        .click();
      await page.locator("[data-history-mode=bingo]").click();
      await page.locator(".bingo-cell").nth(index).click();
      await page.locator("#sheetObsInput").fill("Riêng " + index);
      const cellId = "mm-" + String(index + 1).padStart(2, "0");
      await page.locator(`[data-pick-option="${answerOf(cellId)}"]`).click();
      await page.locator("[data-action=submit-answer]").click();
      await expect(page.locator(".sync-chip")).toContainText("đồng bộ · 2");
      if (index === 1 && page === left) {
        await page.locator(".sync-chip").click();
        const download = page.waitForEvent("download");
        await page.getByText("Xuất hàng đợi riêng tư").click();
        const json = JSON.parse(
          await readFile(await (await download).path(), "utf8"),
        );
        assert.equal(json.pending.length, 2);
        assert.deepEqual(Object.keys(json).sort(), [
          "active",
          "contentVersion",
          "pending",
          "tripId",
        ]);
      }
      const ctx = page.context();
      const url = page.url();
      const reopened = await ctx.newPage();
      await page.close();
      await reopened.goto(url);
      await expect(reopened.locator(".sync-chip")).toContainText("đồng bộ · 2");
      await reopened
        .locator("[data-online=true] [data-jump-site=minh-mang]")
        .click();
      await reopened.locator("[data-history-mode=bingo]").click();
    }
    const [a, b] = [first, last].map((page) => page.context().pages()[0]);
    await a.context().setOffline(false);
    await expect(a.locator(".sync-chip")).toHaveCount(0, { timeout: 25000 });
    await b.context().setOffline(false);
    await expect(b.getByText(/Xung đột/)).toBeVisible({ timeout: 25000 });
    await b.getByText("Đã hiểu").click();
    await expect(b.getByText("Đã hiểu")).toHaveCount(0);
    for (const page of [a, b])
      await expect(page.locator(".bingo-cell").nth(index)).toContainText(
        winner,
      );
  }
  // Rehearse losing local storage on a test device. The replacement starts
  // with the authenticated session only, never with a copied IndexedDB.
  const original = left.context().pages()[0];
  await original.reload();
  await original
    .locator("[data-online=true] [data-jump-site=minh-mang]")
    .waitFor();
  await original.locator("#btnPhonePersona").click();
  await expect(original.getByText(/Sẵn sàng ngoại tuyến/)).toBeVisible();
  await original.getByText("Quay lại", { exact: true }).click();
  await original.context().setOffline(true);
  await original.locator("[data-jump-site=minh-mang]").click();
  await original.locator("[data-history-mode=bingo]").click();
  await original.locator(".bingo-cell").nth(3).click();
  await original.locator("#sheetObsInput").fill("Nhật ký ngoại tuyến");
  await expect(original.locator(".sync-chip")).toContainText("đồng bộ · 1");
  await original.locator(".sync-chip").click();
  await original.locator("summary").click();
  const download = original.waitForEvent("download");
  await original.getByText("Xuất bản sao cá nhân").click();
  const buffer = await readFile(await (await download).path());
  const backup = JSON.parse(buffer.toString());
  assert.equal(Object.keys(backup.trip.entries).length, 103);
  assert.equal(backup.pending.length, 1);
  assert.deepEqual(Object.keys(backup).sort(), [
    "created",
    "format",
    "pending",
    "revision",
    "trip",
  ]);
  const clean = await browser.newContext({
    storageState: { cookies: await original.context().cookies(), origins: [] },
  });
  await original.close();
  const replacement = await clean.newPage();
  await replacement.goto(vite.resolvedUrls!.local[0]);
  await replacement.locator("[data-online=true] #btnPhonePersona").click();
  async function loadBackup() {
    await replacement.locator("summary", { hasText: "Sao lưu" }).click();
    await replacement.locator("input[type=file]").setInputFiles({
      name: "backup.json",
      mimeType: "application/json",
      buffer,
    });
  }
  await loadBackup();
  await replacement.getByText("Mở bản sao riêng").click();
  await expect(replacement.getByText("Nhật ký ngoại tuyến")).toBeVisible();
  await replacement.locator("#btnPhonePersona").click();
  await loadBackup();
  replacement.once("dialog", (dialog) => dialog.accept());
  await replacement.getByText("Phục hồi thao tác chờ").click();
  await expect(replacement.getByRole("dialog")).toHaveCount(0, {
    timeout: 15000,
  });
  await expect(replacement.locator(".sync-chip")).toHaveCount(0, {
    timeout: 15000,
  });
  await replacement.reload();
  await replacement
    .locator("[data-online=true] [data-phone-nav=recap]")
    .click();
  await expect(replacement.getByText("Nhật ký ngoại tuyến")).toBeVisible();
  if (files)
    await fullAlbum(
      db,
      replacement,
      backup.trip.tripId,
      Object.keys(backup.trip.entries),
      files,
    );
  // Stop background polling before the temporary schema is dropped.
  await Promise.all([browser.close(), second.close()]);
  await Promise.allSettled(inFlight);
  console.log("Chromium + WebKit + backup restore OK");
  if (process.env.PAIR_LOAD !== "1") return;
  // Complete the set of ten active trips, resetting only this test schema's IP counter.
  const pairs: ReturnType<typeof device>[][] = [];
  await db.query("UPDATE trips SET status='archived' WHERE status='active'");

  for (let i = 0; i < 10; i++) {
    await db.query("DELETE FROM rate_limits");
    const x = device(),
      y = device();
    await x("trips", profile);
    await x("session");
    await y("join", { ...(await x("invites", {})), profile });
    await y("session");
    pairs.push([x, y]);
  }
  await device()("trips", profile, 503);
  const samples: number[] = [];
  for (let turn = 0; turn < 10; turn++) {
    await Promise.all(
      pairs.map(async (pair, i) => {
        const [writer, reader] = turn % 2 ? pair : [pair[1], pair[0]];
        const active = turn % 2 ? "p1" : "p2";
        const rating = 1 + ((turn + i) % 5);
        const start = performance.now();
        const write = writer("actions", op("rate_food", "cu-01", rating));
        await new Promise((r) => setTimeout(r, 4000));
        const state = await reader("state");
        const { revision } = await write;
        assert.equal(state.revision, revision);
        assert.equal(
          state.personal.find((p: { slot: string }) => p.slot === active)
            .rating,
          rating,
        );
        samples.push(performance.now() - start);
      }),
    );
  }
  samples.sort((a, b) => a - b);
  console.log(
    "100 operations across 10 trips. p95 (ms)",
    Math.round(samples[94]),
  );
  assert(samples[94] < 5000);
});
