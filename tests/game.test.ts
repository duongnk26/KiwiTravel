import { expect, it } from "vitest";
import data from "../data/hue-stations.json";
import {
  applyGameAction as act,
  createInitialProgress,
  computeBingo,
  getBoardStats,
  getStationView,
} from "../shared/game";
const mm = data.historicalSites[1];
it("counts every line across 79 stations", () => {
  let total = 0;
  for (const b of [
    ...data.historicalSites,
    ...Object.values(data.extraCategories),
  ]) {
    const e = createInitialProgress(b);
    for (const i of b.items)
      e[i.id] = act(act(e[i.id], "p1", "reveal"), "p1", "pass");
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
  expect(total).toBe(58);
});
it("enforces one stamp, hides answers from partner and blocks four center lines", () => {
  const entries = createInitialProgress(mm),
    id = "mm-05",
    initial = entries[id];
  expect(() => act(initial, "p1", "pass")).toThrow();
  const fail = act(act(initial, "p1", "reveal"), "p1", "fail");
  expect(() => act(fail, "p1", "reveal")).toThrow();
  const review = act(fail, "p2", "reveal"),
    pass = act(review, "p2", "pass");
  expect(pass.stampedBy).toBe("p2");
  expect(() => act(pass, "p2", "pass")).toThrow();
  expect(
    getStationView(
      act(act(initial, "p1", "reveal"), "p1", "pass"),
      "p2",
      mm.items[4],
    ).answer,
  ).toBeNull();
  entries[id] = act(review, "p2", "fail");
  expect(computeBingo(mm, entries).blocked).toHaveLength(4);
});
it("mm-09 asks about observable steps", () => {
  const last = mm.items[8];
  expect(last.answerKey[0][1]).toBe("33 bậc");
  expect(JSON.stringify(last)).not.toContain("20/8 âm lịch");
});
