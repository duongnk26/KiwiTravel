import { openDB } from "idb";
import { applyGameAction } from "../../shared/game";
import { fresh } from "./storage";
import type { Snapshot, Op } from "./Pair";

export type Journal = {
  base: Snapshot;
  pending: Op[];
  lastSync: number;
  conflicts: string[];
};
const database = () =>
  openDB("soan-pair", 1, {
    upgrade(db) {
      db.createObjectStore("journals");
    },
  });
export const keyFor = (s: Snapshot) => s.tripId + ":" + s.active;
const version = fresh().contentVersion;
const key = (id: string) => version + ":" + id;
export async function readJournal(id: string): Promise<Journal | undefined> {
  const db = await database();
  try {
    return await db.get("journals", key(id));
  } finally {
    db.close();
  }
}
// Re-read inside the transaction so an acknowledgement cannot erase a newer edit.
export async function editJournal(
  id: string,
  edit: (j: Journal | undefined) => Journal | undefined,
) {
  const db = await database();
  try {
    const tx = db.transaction("journals", "readwrite");
    const next = edit(await tx.store.get(key(id)));
    if (next) await tx.store.put(next, key(id));
    else await tx.store.delete(key(id));
    await tx.done;
    return next;
  } finally {
    db.close();
  }
}
export function project({ base: s, pending }: Journal) {
  const entries = { ...fresh().entries, ...structuredClone(s.entries) };
  const p = s.active;
  for (const a of s.personal ?? []) {
    const e = entries[a.station];
    if (a.note !== null && a.slot === p) e.notes[p] = a.note;
    if (a.rating) (e.ratings ??= {})[a.slot] = a.rating;
  }
  for (const op of pending) {
    const e = entries[op.stationId];
    if (op.action === "save_note") e.notes[p] = String(op.value);
    else if (op.action === "rate_food")
      (e.ratings ??= {})[p] = Number(op.value);
    else if (
      op.action === "pass" ||
      op.action === "fail" ||
      op.action === "reveal"
    ) {
      // An action may already have committed when its response was lost.
      if (
        !e.stampedBy &&
        e.playerStatus[p] === (op.action === "reveal" ? "pending" : "reviewing")
      )
        Object.assign(e, applyGameAction(e, p, op.action));
    }
  }
  return entries;
}
export function exportQueue(j: Journal) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify(
          {
            contentVersion: version,
            tripId: j.base.tripId,
            active: j.base.active,
            pending: j.pending,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    ),
  );
  a.download = "so-an-cho-dong-bo.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
