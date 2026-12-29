import {walkingOrder} from "./routes.js";
import { z } from "zod";
export const players = ["p1", "p2"] as const;
const player = z.enum(players);
const status = z.enum(["pending", "passed", "failed"]);
export type PlayerId = z.infer<typeof player>;
export type PlayerStatus = z.infer<typeof status>;
export const progress = z
  .object({
    stationId: z.string(),
    questionVersion: z.literal(2).optional(),
    stampedBy: player.nullable(),
    playerStatus: z.record(player, status),
    notes: z.partialRecord(player, z.string()),
    choices: z.partialRecord(player, z.number().int().min(0).max(3)).optional(),
  })
  .refine((e) =>
    players.every(
      (p) => (e.playerStatus[p] === "passed") === (e.stampedBy === p),
    ),
  );
export type StationProgress = z.infer<typeof progress>;
export type Board = { id?: string; cols: number; rows: number; items: { id: string }[] };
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
export const resolved = (e: StationProgress) =>
  Boolean(e.stampedBy) || locked(e);
export const other = (p: PlayerId) => (p === "p1" ? "p2" : "p1");
export function applyAnswer(
  e: StationProgress,
  p: PlayerId,
  choice: number,
  answerIndex: number,
): StationProgress {
  if (
    e.stampedBy ||
    e.playerStatus[p] !== "pending" ||
    !Number.isInteger(choice) ||
    choice < 0 ||
    choice > 3
  )
    throw Error("Lượt không hợp lệ");
  const passed = choice === answerIndex;
  return {
    ...e,
    // A rescue continues the first player's question, even across a release.
    ...(players.every((slot) => e.playerStatus[slot] === "pending")
      ? { questionVersion: 2 as const }
      : {}),
    stampedBy: passed ? p : null,
    playerStatus: { ...e.playerStatus, [p]: passed ? "passed" : "failed" },
    choices: { ...(e.choices ?? {}), [p]: choice },
  };
}
export function getStationView(
  e: StationProgress,
  p: PlayerId,
  item: {
    answerKey: string[][];
    decode: string;
    challenge: { answerIndex: number };
  },
) {
  const done = resolved(e);
  return {
    state: e.playerStatus[p],
    note: e.notes[p] ?? "",
    myChoice: e.choices?.[p] ?? null,
    correctChoice: done ? item.challenge.answerIndex : null,
    answer: done ? item.answerKey : null,
    decode: done ? item.decode : null,
  };
}
export function buildBingoLines(board: Board) {
  const { cols, rows } = board;
  const items = walkingOrder(board);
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
