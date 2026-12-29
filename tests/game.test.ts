import { expect, it } from "vitest";
import data from "../data/hue-stations.json";
import {
  applyAnswer as act,
  createInitialProgress,
  computeBingo,
  getBoardStats,
  getStationView,
  progress,
} from "../shared/game";
const mm = data.historicalSites[1];
it("counts every line across 103 stations", () => {
  let total = 0;
  for (const b of [
    ...data.historicalSites,
    ...Object.values(data.extraCategories),
  ]) {
    const e = createInitialProgress(b);
    for (const i of b.items)
      e[i.id] = act(e[i.id], "p1", i.challenge.answerIndex, i.challenge.answerIndex);
    const stats = getBoardStats(b, e);
    expect(stats.next).toBeNull();
    expect(stats.won.length).toBe(
      b.cols + b.rows + (b.cols === b.rows ? 2 : 0),
    );
    total += stats.won.length;
    const first = b.items[0].id;
    e[first] = {
      ...e[first],
      stampedBy: null,
      playerStatus: { p1: "failed", p2: "pending" },
    };
    expect(getBoardStats(b, e).next).toBe(first);
    e[first].playerStatus.p2 = "failed";
    expect(computeBingo(b, e).blocked.length).toBe(b.cols === b.rows ? 3 : 2);
  }
  expect(total).toBe(75);
});
it("enforces one stamp, keeps answer hidden on single fail, and blocks four center lines", () => {
  const entries = createInitialProgress(mm),
    id = "mm-05",
    item = mm.items[4],
    right = item.challenge.answerIndex,
    wrong = (right + 1) % 4,
    initial = entries[id];
  expect(() => act(initial, "p1", 4, right)).toThrow();
  expect(
    progress.safeParse({
      ...initial,
      playerStatus: { p1: "reviewing", p2: "pending" },
    }).success,
  ).toBe(false);
  const fail = act(initial, "p1", wrong, right);
  expect(fail.stampedBy).toBeNull();
  expect(fail.playerStatus).toEqual({ p1: "failed", p2: "pending" });
  expect(() => act(fail, "p1", right, right)).toThrow();
  // Strict anti-spoiler: neither player sees answer/decode/correctChoice while only 1 failed
  for (const p of ["p1", "p2"] as const) {
    const v = getStationView(fail, p, item);
    expect(v.answer).toBeNull();
    expect(v.decode).toBeNull();
    expect(v.correctChoice).toBeNull();
  }
  // Partner rescues tile
  const rescued = act(fail, "p2", right, right);
  expect(rescued.stampedBy).toBe("p2");
  expect(() => act(rescued, "p2", right, right)).toThrow();
  for (const p of ["p1", "p2"] as const) {
    const v = getStationView(rescued, p, item);
    expect(v.answer).toEqual(item.answerKey);
    expect(v.decode).toBe(item.decode);
    expect(v.correctChoice).toBe(right);
  }
  // Both fail -> blocks 4 center lines and reveals answer/decode
  const bothFail = act(fail, "p2", wrong, right);
  entries[id] = bothFail;
  expect(computeBingo(mm, entries).blocked).toHaveLength(4);
  for (const p of ["p1", "p2"] as const) {
    const v = getStationView(bothFail, p, item);
    expect(v.answer).toEqual(item.answerKey);
    expect(v.decode).toBe(item.decode);
    expect(v.correctChoice).toBe(right);
  }
});
it("mm-09 asks about observable steps", () => {
  const last = mm.items[8];
  expect(last.answerKey[0][1]).toBe("33 bậc");
  expect(JSON.stringify(last)).not.toContain("20/8 âm lịch");
});

it("backs up only the current player and refuses unsafe replays", async () => {
  const { fresh } = await import("../app/src/storage");
  const { makeBackup, readBackup, resume } = await import("../app/src/backup");
  const t = fresh();
  const operation = {
    operationId: crypto.randomUUID(),
    action: "save_note",
    value: "cá nhân",
    stationId: "mm-01",
  };
  const base = {
    ...t,
    revision: 3,
    personal: null,
    status: "active",
    poll: 4000,
    idle: 30000,
    token: "SECRET",
  };
  base.entries["mm-01"].notes.p2 = "không xuất";
  const j = { base, lastSync: Date.now(), conflicts: [], pending: [operation] };
  const b = makeBackup(j);
  const text = JSON.stringify(b);
  expect(text).not.toMatch(/SECRET|không xuất/);
  const result = await readBackup(new File([text], "test.json"));
  expect(result.trip.entries["mm-01"].notes).toEqual({ p1: "cá nhân" });
  const clean = { ...j, pending: [] };
  expect(resume(clean, result).pending).toEqual([operation]);
  expect(() => resume(j, result)).toThrow(/còn thao tác/);
  for (const patch of [
    { active: "p2" as const },
    { tripId: "khác" },
    { revision: 4 },
    { status: "waiting" },
  ]) {
    expect(() =>
      resume({ ...clean, base: { ...base, ...patch } }, result),
    ).toThrow();
  }
  for (const pending of [
    [operation, operation],
    [{ ...operation, action: "rate_food", value: 2 }],
    [{ ...operation, stationId: "foo" }],
    [{ ...operation, playerId: "p2" }],
  ]) {
    await expect(
      readBackup(new File([JSON.stringify({ ...b, pending })], "test.json")),
    ).rejects.toThrow();
  }
});

import { captureTime, suggestDay } from "../app/src/photoDay";
import sharp from "sharp";

it("assigns Vietnam calendar days at midnight with EXIF, completion and pin precedence", async () => {
  const start = "2026-12-30";
  const completed = "2026-12-30T16:59:59Z";
  const pinned = "2026-12-31T17:00:00Z";
  expect(suggestDay(null, completed)).toBeNull();
  expect(suggestDay(start, "2027-01-02T17:00:00Z", completed)).toBeNull();
  expect(suggestDay(start, "2026-12-29T16:59:59Z", completed)).toBeNull();
  expect(suggestDay(start, "2027-01-02T16:59:59Z")).toBe(4);
  const image = sharp("icons/icon-192.png").jpeg();
  const missing = await captureTime(await image.toBuffer());
  expect(missing).toBeUndefined();
  expect(suggestDay(start, missing, completed, pinned)).toBe(1);
  expect(suggestDay(start, missing, undefined, pinned)).toBe(3);
  const exif = await captureTime(
    await image
      .withExif({
        IFD2: {
          DateTimeOriginal: "2026:12:30 17:00:00",
          OffsetTimeOriginal: "+00:00",
        },
      })
      .toBuffer(),
  );
  expect(suggestDay(start, exif, completed, pinned)).toBe(2);
});

import { planFor, walkingOrder, stepNumber } from "../shared/routes";
it("covers all stops and follows walking numbers for Bingo without mutating source data", () => {
  for (const site of data.historicalSites) {
    const plan = planFor(site)!;
    expect(plan.sources.length).toBeGreaterThanOrEqual(2);
    expect(plan.stops.every((s) => s.anchorId && s.access)).toBe(true);
    const before = site.items.map((i) => i.id);
    const entries = createInitialProgress(site);
    for (const [i, item] of walkingOrder(site).entries()) {
      expect(stepNumber(site, item.id)).toBe(i + 1);
      expect(getBoardStats(site, entries).next).toBe(item.id);
      entries[item.id].stampedBy = "p1";
    }
    expect(site.items.map((t) => t.id)).toEqual(before);
    expect(getBoardStats(site, entries).next).toBeNull();
    expect(computeBingo(site, entries).won[1].ids).toEqual(
      plan.stops.slice(site.cols, site.cols * 2).map((stop) => stop.id),
    );
  }
  const dn = data.historicalSites[0];
  expect(stepNumber(dn, "dn-08")).toBe(10);
  expect(walkingOrder({ ...dn, items: dn.items.slice(1) })).toEqual(
    dn.items.slice(1),
  );
});

import { diplomas } from "../shared/seals";
it("recalculates thresholds and counts distinct dishes, boards and rescues", () => {
  const boards = [...data.historicalSites, ...Object.values(data.extraCategories)];
  const e: Parameters<typeof diplomas>[0] = Object.assign({}, ...boards.map(createInitialProgress));
  const has = (id: string) => diplomas(e).some(a => a.id === id && a.unlocked);
  function stamp(board: number, n: number) {
    for (const {id} of boards[board].items.slice(0,n))
      if (!e[id].stampedBy) e[id] = act(e[id], "p1", 0, 0);
  }
  stamp(4,6);
  expect(has("tam-hoi")).toBe(false);
  stamp(5,3);
  expect(has("di-san-moi")).toBe(true);
  stamp(0,7);
  expect(has("noi-cung")).toBe(false);
  stamp(0,8);
  expect(has("noi-cung")).toBe(true);
  expect(has("tam-hoi")).toBe(true);
  stamp(1,4);
  stamp(2,3);
  expect(has("tam-lang")).toBe(false);
  stamp(2,4);
  expect(has("tam-lang")).toBe(true);
  stamp(9,5);
  e["cu-01"].ratings = {p1:4,p2:5};
  e["cu-02"].ratings = {p1:4};
  expect(has("ngu-thien")).toBe(false);
  e["cu-03"].ratings = {p2:5};
  expect(has("ngu-thien")).toBe(true);
  e["cu-01"].playerStatus.p2="failed";
  expect(has("dong-tam")).toBe(false);
  e["cu-02"].playerStatus.p2="failed";
  expect(has("dong-tam")).toBe(true);
});

it("recomputes Đại Nội wins and locks by walking order from persisted station IDs", () => {
  const site = data.historicalSites[0];
  const entries = createInitialProgress(site);
  for (const id of ["dn-05", "dn-06", "dn-07", "dn-09"])
    entries[id].stampedBy = "p1";
  entries["dn-08"].playerStatus = {p1: "failed", p2: "failed"};
  const saved = JSON.stringify(entries);
  const {won, blocked} = computeBingo(site, entries);
  expect(won.map(l=>l.label)).toEqual(["Hàng 2"]);
  expect(blocked.map(l=>l.label)).toEqual(["Hàng 3","Cột 2","Chéo phụ"]);
  expect(JSON.stringify(entries)).toBe(saved);
});

it("keeps the Austin stop left of and behind Đại Hùng when entering from the river", () => {
  const site = data.historicalSites.find((s) => s.id === "thien-mu")!;
  const { stops } = planFor(site)!;
  const point = (id: string) => stops.find((s) => s.id === id)!.point;
  const [axis, yard] = point("tm-04");
  const [car, display] = point("tm-05");
  expect(point("tm-01")[1]).toBeGreaterThan(yard);
  expect(car).toBeLessThan(axis);
  expect(display).toBeLessThan(yard);
  expect(point("tm-06")[1]).toBeLessThan(display);
});

it("places the bell left of the tower at roughly the same depth in the forecourt", () => {
  const site = data.historicalSites.find((s) => s.id === "thien-mu")!;
  const [, tower, bell] = planFor(site)!.stops;
  expect(bell.point[0]).toBeLessThan(tower.point[0]);
  expect(Math.abs(bell.point[1] - tower.point[1])).toBeLessThan(12);
});

it("preserves the approach axes and observation groups of the other seven sites", () => {
  const route = (id: string) => planFor(data.historicalSites.find((s) => s.id === id)!)!.stops;
  const palace = route("dai-noi");
  expect(palace[13].point[0]).toBe(palace[1].point[0]);
  expect(palace[14].point[0]).toBeGreaterThan(palace[13].point[0]);
  const mm = route("minh-mang");
  expect(new Set(mm.map((s) => s.point[0])).size).toBe(1);
  expect(mm[1].via?.length).toBeGreaterThan(0);
  const td = route("tu-duc");
  const tdStop = (id: string) => td.find((s) => s.id === id)!;
  expect(tdStop("td-02").point[0]).toBeGreaterThan(tdStop("td-05").point[0]);
  expect(tdStop("td-09").point[0]).toBeLessThan(tdStop("td-06").point[0]);
  const kd = route("khai-dinh");
  expect(kd[3].point[0]).toBe(kd[2].point[0]);
  expect(kd[1].point[0]).toBeLessThan(kd[3].point[0]);
  const ad = route("an-dinh");
  expect(ad[3].anchorId).toBe(ad[4].anchorId);
  expect(ad[5].point[1]).toBeLessThan(ad[2].point[1]);
  const qh = route("quoc-hoc");
  expect(qh[2].point[0]).toBeGreaterThan(qh[1].point[0]);
  const bt = route("bao-tang-co-vat");
  expect(bt.map(s => s.id)).toEqual(["bt-01","bt-07","bt-03","bt-02","bt-08","bt-04","bt-05","bt-06","bt-09"]);
  const [, guns, pots, columns, enamel, china, throne, cham, house] = bt;
  expect(guns.point[1]).toBeGreaterThan(pots.point[1]);
  expect(pots.point[1]).toBeGreaterThan(enamel.point[1]);
  expect(new Set(bt.slice(3,7).map(s => s.anchorId))).toEqual(new Set(["Điện Long An"]));
  expect(enamel.point[1]).toBe(china.point[1]);
  expect(enamel.point[0]).toBeLessThan(columns.point[0]);
  expect(china.point[0]).toBeGreaterThan(columns.point[0]);
  expect(throne.point[0]).toBe(columns.point[0]);
  expect(throne.point[1]).toBeLessThan(columns.point[1]);
  expect(cham.point[0]).toBeGreaterThan(china.point[0]);
  expect(Math.abs(cham.point[1]-throne.point[1])).toBeLessThan(20);
  expect(cham.via).toContainEqual([188,296]);
  expect(house.point[0]).toBeGreaterThan(cham.point[0] + 120);
  expect(house.point[1]).toBeGreaterThan(cham.point[1]);
  expect(house.via).toEqual([[cham.point[0], 320], [house.point[0], 320]]);
  expect(house.point[1]).toBeLessThan(320);

});

it("keeps unverified Khải Định and Tự Đức legs disconnected without red pickup styling", async () => {
  const { routeMap } = await import("../app/src/routeMap.js");
  const makeMarkers = (n: number) =>
    Array.from({ length: n }, () => ({ kind: "", status: "Chưa chơi", next: false }));

  const kdSite = data.historicalSites.find((s) => s.id === "khai-dinh")!;
  const kdPlan = planFor(kdSite)!;
  const kdStop = (id: string) => kdPlan.stops.find((s) => s.id === id)!;
  expect(kdPlan.height).toBe(670);
  expect(kdStop("kd-02").anchorId).toBe("sân chầu");
  expect(kdStop("kd-03").anchorId).toBe("sân chầu");
  expect(kdStop("kd-02").gap).toBe(true);
  expect(kdStop("kd-03").gap).toBe(true);
  expect(kdStop("kd-04").point[0]).toBe(180);
  expect(kdStop("kd-04").point[1]).toBeGreaterThan(363);
  expect(kdStop("kd-05").gap).toBe(true);
  for (const id of ["kd-07", "kd-08", "kd-09"]) {
    expect(kdStop(id).anchorId).toBe("Thiên Định");
    expect(kdStop(id).gap).toBe(true);
  }
  expect(kdPlan.stops.every((s) => s.access === "field-check" && !("via" in s))).toBe(true);
  expect(kdSite.items.find((i) => i.id === "kd-06")!.spot).not.toContain("bước qua cửa chính");
  const kdHtml = routeMap(kdSite, makeMarkers(kdSite.items.length));
  expect((kdHtml.match(/<polyline /g) ?? []).length).toBe(4);
  expect(kdHtml).not.toContain("var(--do-son)");
  expect(kdHtml).toContain('x="44" y="440" width="272" height="58"');

  const tdSite = data.historicalSites.find((s) => s.id === "tu-duc")!;
  const tdPlan = planFor(tdSite)!;
  const tdStop = (id: string) => tdPlan.stops.find((s) => s.id === id)!;
  expect("width" in tdPlan ? tdPlan.width : 360).toBe(560);
  expect(tdPlan.height).toBe(520);
  expect(tdPlan.stops.map((s) => s.id)).toEqual([
    "td-01", "td-02", "td-10", "td-03",
    "td-04", "td-11", "td-05", "td-12",
    "td-06", "td-07", "td-08", "td-09",
  ]);
  expect(tdStop("td-01").point[1]).toBeGreaterThan(tdStop("td-02").point[1]);
  expect(tdStop("td-02").point[1]).toBeGreaterThan(tdStop("td-10").point[1]);
  expect(tdStop("td-10").point[1]).toBeGreaterThan(tdStop("td-03").point[1]);
  for (const id of ["td-04", "td-11", "td-05", "td-12", "td-06", "td-08", "td-09"]) {
    expect(tdStop(id).gap).toBe(true);
  }
  expect(tdStop("td-06").point[0]).toBeGreaterThan(tdStop("td-07").point[0]);
  expect(tdStop("td-07").point[0]).toBeGreaterThan(tdStop("td-08").point[0]);
  expect(tdStop("td-08").point[0]).toBeGreaterThan(tdStop("td-09").point[0]);
  expect(tdStop("td-07").point[0]).toBeGreaterThan(240);
  expect(tdStop("td-08").point[1]).toBeGreaterThan(148);
  expect(tdStop("td-09").point[0]).toBeGreaterThan(76);
  expect(tdPlan.stops.every((s) => s.access === "field-check" && !("via" in s))).toBe(true);
  const tdHtml = routeMap(tdSite, makeMarkers(tdSite.items.length));
  expect((tdHtml.match(/<polyline /g) ?? []).length).toBe(4);
  expect(tdHtml).not.toContain("var(--do-son)");
});
