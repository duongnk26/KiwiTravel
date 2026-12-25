import { openDB } from "idb";
import { z } from "zod";
import content from "../../data/hue-stations.json";
import { createInitialProgress, players, progress } from "../../shared/game";
import { portraits } from "./portraits";
export const board = content.historicalSites.find((s) => s.id === "minh-mang")!;
export const canSwitch =
  import.meta.env.DEV || import.meta.env.VITE_VERCEL_ENV === "preview";
const player = z.enum(players);
export const boards = [
  ...content.historicalSites,
  ...Object.values(content.extraCategories),
];
const items = boards.flatMap((b) => b.items.map((i) => ({ id: i.id })));
const empty = () =>
  Object.fromEntries(
    boards.flatMap((b) => Object.entries(createInitialProgress(b))),
  );
const station = z.string().refine((id) => items.some((i) => i.id === id));
const profile = z.object({
  name: z.string().max(14),
  char: z.string().refine((id) => portraits.some((c) => c.id === id)),
});
const entrySchema = progress.safeExtend({
  completedAt: z.iso.datetime().optional(),
  ratings: z
    .partialRecord(player, z.number().int().min(1).max(5))
    .optional(),
});
export const schema = z
  .object({
    version: z.literal(2),
    contentVersion: z.literal(content.meta.version),
    tripId: z.string(),
    startDate: z.iso.date().nullish(),
    profiles: z.record(player, profile),
    screen: z.enum(["setup", "home", "board", "codex", "seals", "recap"]),
    site: z
      .string()
      .refine((id) => content.historicalSites.some((s) => s.id === id)),
    section: z.enum(["history", "architecture", "cuisine", "lifestyle"]),
    mode: z.enum(["bingo", "route"]),
    active: player,
    open: station.nullable(),
    entries: z.record(station, entrySchema),
  })
  .refine((t) => items.every((i) => t.entries[i.id]?.stationId === i.id));
export type Trip = z.infer<typeof schema>;
export function fresh(): Trip {
  return {
    version: 2,
    site: "dai-noi",
    section: "history",
    mode: "route",
    contentVersion: content.meta.version,
    tripId: crypto.randomUUID(),
    profiles: {
      p1: { name: "", char: portraits[0].id },
      p2: { name: "", char: portraits[2].id },
    },
    active: "p1",
    screen: "setup",
    open: null,
    entries: empty(),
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
    const trip = value === undefined ? fresh() : restore(value);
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

export function restore(value: unknown): Trip {
  const old = z
    .object({ version: z.literal(1), entries: z.record(z.string(), progress) })
    .passthrough()
    .safeParse(value);
  if (old.success) {
    if (!board.items.every((i) => old.data.entries[i.id]?.stationId === i.id))
      throw Error("Thiếu tiến độ");
    return schema.parse({
      ...old.data,
      version: 2,
      contentVersion: content.meta.version,
      site: "minh-mang",
      section: "history",
      mode: "route",
      entries: { ...empty(), ...old.data.entries },
    });
  }
  const old2 = z
    .object({
      version: z.literal(2),
      contentVersion: z.literal("0.3.2"),
      entries: z.record(z.string(), entrySchema),
    })
    .passthrough()
    .safeParse(value);
  if (old2.success) {
    const keys = Object.keys(old2.data.entries);
    if (
      keys.length !== 79 ||
      !board.items.every((i) => old2.data.entries[i.id]?.stationId === i.id) ||
      !keys.every(
        (k) =>
          items.some((i) => i.id === k) &&
          old2.data.entries[k].stationId === k,
      )
    )
      throw Error("Thiếu tiến độ");
    return schema.parse({
      ...old2.data,
      contentVersion: content.meta.version,
      entries: { ...empty(), ...old2.data.entries },
    });
  }
  return schema.parse(value);
}
