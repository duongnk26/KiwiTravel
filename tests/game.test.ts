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
it("counts every line across 97 stations", () => {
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
  expect(total).toBe(73);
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
it("covers all stops and follows walking numbers without moving Bingo cells", () => {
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
      before.slice(site.cols, site.cols * 2),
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
