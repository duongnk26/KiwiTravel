import { openDB } from "idb";
import { z } from "zod";
import content from "../../data/hue-stations.json";
import { createInitialProgress, players, progress } from "../../shared/game";
import { portraits } from "./portraits";
export const board = content.historicalSites.find((s) => s.id === "minh-mang")!;
export const canSwitch =
  import.meta.env.DEV || import.meta.env.VITE_VERCEL_ENV === "preview";
const player = z.enum(players);
const station = z.string().refine((id) => board.items.some((i) => i.id === id));
const profile = z.object({
  name: z.string().max(14),
  char: z.string().refine((id) => portraits.some((c) => c.id === id)),
});
export const schema = z
  .object({
    version: z.literal(1),
    contentVersion: z.literal(content.meta.version),
    tripId: z.string(),
    profiles: z.record(player, profile),
    screen: z.enum(["setup", "home", "board"]),
    active: player,
    open: station.nullable(),
    entries: z.record(station, progress),
  })
  .refine((t) => board.items.every((i) => t.entries[i.id]?.stationId === i.id));
export type Trip = z.infer<typeof schema>;
export function fresh(): Trip {
  return {
    version: 1,
    contentVersion: content.meta.version,
    tripId: crypto.randomUUID(),
    profiles: {
      p1: { name: "Minh", char: portraits[0].id },
      p2: { name: "An", char: portraits[2].id },
    },
    active: "p1",
    screen: "setup",
    open: null,
    entries: createInitialProgress(board),
  };
}
const db = () =>
  openDB("kiwitravel-p1", 1, {
    upgrade(d) {
      d.createObjectStore("trips");
    },
  });
export async function load() {
  const d = await db();
  try {
    const value = await d.get("trips", "trial");
    const trip = value === undefined ? fresh() : schema.parse(value);
    if (!canSwitch) trip.active = "p1";
    return trip;
  } finally {
    d.close();
  }
}
export async function save(t: Trip) {
  const d = await db();
  try {
    await d.put("trips", schema.parse(t), "trial");
  } finally {
    d.close();
  }
}
