import { getBoardStats } from "../../shared/game";
import { diplomas, rescues } from "../../shared/seals";
import { boards, type Trip } from "./storage";
import { days, suggestDay } from "./photoDay";
import type { Photo } from "./Photos";
import { walkingOrder } from "../../shared/routes";
const stops = boards.flatMap((b) =>
  walkingOrder<{ id: string; title: string }>(b).map((i) => ({
    ...i,
    board: b,
  })),
);
const order = new Map(stops.map((i, n) => [i.id, n]));
export function recap(t: Trip, photos: Photo[] = []) {
  const e = t.entries;
  const stats = boards.map((b) => ({ b, ...getBoardStats(b, e) }));
  const stamped = stops
    .filter((i) => e[i.id].stampedBy)
    .map((i) => {
      const time = e[i.id].completedAt;
      return {
        ...i,
        day: time ? suggestDay(t.startDate, undefined, time) : null,
      };
    });
  const totalBingos = stats.reduce((n, s) => n + s.won.length, 0);
  const awards = diplomas(e, { done: stamped.length, totalBingos });
  const timeline = [...days, null]
    .map((day) => {
      const at = stamped.filter((i) => i.day === day);
      const pics = photos
        .filter((p) => (p.visitDay ?? null) === day)
        .sort(
          (a, b) =>
            order.get(a.station)! - order.get(b.station)! ||
            a.slot.localeCompare(b.slot),
        );
      return {
        day,
        count: at.length,
        places: [...new Set(at.map((i) => i.board.shortName))],
        pics,
      };
    })
    .filter((d) => d.count || d.pics.length);
  const meals = stops
    .filter((i) => i.board.id === "cuisine")
    .map((i) => {
      const { p1: a, p2: b } = e[i.id].ratings ?? {};
      return {
        ...i,
        a,
        b,
        avg: a && b ? (a + b) / 2 : a || b || 0,
        diff: a && b ? Math.abs(a - b) : 0,
      };
    });
  const favorite = meals.find((i) => i.avg === 5 && i.a && i.b);
  const contrast = meals
    .filter((i) => i.diff >= 2)
    .sort((x, y) => y.diff - x.diff)[0];
  return {
    timeline,
    stats,
    totalBingos,
    done: stamped.length,
    awards,
    earned: awards.filter((a) => a.unlocked),
    one: rescues(e, "p1"),
    two: rescues(e, "p2"),
    favorite,
    contrast,
    food: meals.filter((i) => i.avg).sort((x, y) => y.avg - x.avg),
    notes: stops.filter((i) => e[i.id].notes[t.active]?.trim()),
  };
}
