import {walkingOrder} from "./routes.js";
import { z } from "zod";
export const players = ["p1", "p2"] as const;
const player = z.enum(players);
const status = z.enum(["pending", "reviewing", "passed", "failed"]);
export type PlayerId = z.infer<typeof player>;
export type PlayerStatus = z.infer<typeof status>;
export const progress = z
  .object({
    stationId: z.string(),
    stampedBy: player.nullable(),
    playerStatus: z.record(player, status),
    notes: z.partialRecord(player, z.string()),
  })
  .refine((e) =>
    players.every(
      (p) => (e.playerStatus[p] === "passed") === (e.stampedBy === p),
    ),
  );
export type StationProgress = z.infer<typeof progress>;
export type Board = { cols: number; rows: number; items: { id: string }[] };
type Entries = Record<string, StationProgress>;
export function createInitialProgress(board: Board): Entries {
  return Object.fromEntries(
    board.items.map(({ id }) => [
      id,
      {
        stationId: id,
        stampedBy: null,
        playerStatus: { p1: "pending", p2: "pending" },
        notes: {},
      },
    ]),
  );
}
export const locked = (e: StationProgress) =>
  players.every((p) => e.playerStatus[p] === "failed");
export const other = (p: PlayerId) => (p === "p1" ? "p2" : "p1");
export type Action = "reveal" | "pass" | "fail";
export function applyGameAction(
  e: StationProgress,
  p: PlayerId,
  a: Action,
): StationProgress {
  const expected = a === "reveal" ? "pending" : "reviewing";
  if (e.stampedBy || e.playerStatus[p] !== expected)
    throw Error("Lượt không hợp lệ");
  const result = {
    reveal: "reviewing",
    pass: "passed",
    fail: "failed",
  } as const;
  return {
    ...e,
    stampedBy: a === "pass" ? p : null,
    playerStatus: { ...e.playerStatus, [p]: result[a] },
  };
}
export function getStationView(
  e: StationProgress,
  p: PlayerId,
  item: { answerKey: string[][]; decode: string },
) {
  const state = e.playerStatus[p],
    finished = state === "passed" || state === "failed";
  return {
    state,
    note: e.notes[p] ?? "",
    answer:
      finished || (!e.stampedBy && state === "reviewing")
        ? item.answerKey
        : null,
    decode: finished ? item.decode : null,
  };
}
export function buildBingoLines({ cols, rows, items }: Board) {
  const line = (label: string, n: number, start: number, step: number) => ({
    label,
    ids: Array.from({ length: n }, (_, i) => items[start + step * i].id),
  });
  return [
    ...Array.from({ length: rows }, (_, i) =>
      line("Hàng " + (i + 1), cols, i * cols, 1),
    ),
    ...Array.from({ length: cols }, (_, i) =>
      line("Cột " + (i + 1), rows, i, cols),
    ),
    ...(cols === rows
      ? [
          line("Chéo chính", cols, 0, cols + 1),
          line("Chéo phụ", cols, cols - 1, cols - 1),
        ]
      : []),
  ];
}
export function computeBingo(b: Board, e: Entries) {
  const lines = buildBingoLines(b);
  return {
    won: lines.filter((l) => l.ids.every((id) => e[id].stampedBy)),
    blocked: lines.filter((l) => l.ids.some((id) => locked(e[id]))),
    total: lines.length,
  };
}
export const getNextStation = (b: Board, e: Entries) =>
  walkingOrder(b).find(({ id }) => !e[id].stampedBy && !locked(e[id]))?.id ?? null;
export function getBoardStats(b: Board, e: Entries) {
  return {
    ...computeBingo(b, e),
    done: b.items.filter((i) => e[i.id].stampedBy).length,
    failed: b.items.filter((i) => locked(e[i.id])).length,
    next: getNextStation(b, e),
  };
}
