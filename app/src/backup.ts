import { z } from "zod";
import { action } from "../../shared/action";
import { fresh, schema } from "./storage";
import { project, type Journal } from "./offline";

const format = z
  .strictObject({
    format: z.literal("soan-1"),
    created: z.iso.datetime(),
    revision: z.number().int().positive(),
    trip: schema,
    pending: z.array(action),
  })
  .refine(
    (b) =>
      new Set(b.pending.map((o) => o.operationId)).size === b.pending.length,
  );
export type Backup = z.infer<typeof format>;

export function makeBackup(j: Journal) {
  const { tripId, active, revision, profiles } = j.base;
  const initial = fresh();
  const entries = project(j);
  for (const e of Object.values(entries)) {
    const note = e.notes[active];
    e.notes = note === undefined ? {} : { [active]: note };
  }
  return format.parse({
    format: "soan-1",
    created: new Date().toISOString(),
    revision,
    trip: {
      ...initial,
      tripId,
      active,
      profiles: { ...initial.profiles, ...profiles },
      entries,
      screen: "recap",
    },
    pending: JSON.parse(JSON.stringify(j.pending)),
  });
}

export async function readBackup(file: File) {
  if (file.size > 8 * 1024 * 1024) throw Error("Tệp vượt quá 8 MB.");
  const parsed = format.safeParse(JSON.parse(await file.text()));
  if (!parsed.success)
    throw Error("Tệp không hợp lệ hoặc khác phiên bản nội dung.");
  const b = parsed.data;
  return {
    ...b,
    trip: {
      ...fresh(),
      screen: "recap" as const,
      tripId: b.trip.tripId,
      active: b.trip.active,
      entries: b.trip.entries,
      profiles: b.trip.profiles,
    },
  };
}

// Preserve operation IDs for server deduplication. Never replace confirmed state.
export function resume(j: Journal, b: Backup): Journal {
  if (
    j.base.tripId !== b.trip.tripId ||
    j.base.active !== b.trip.active ||
    j.base.status !== "active"
  )
    throw Error(
      "Hãy khôi phục đúng chuyến và đúng người bằng mã cá nhân trước.",
    );
  if (j.pending.length) throw Error("Máy còn thao tác chờ. Hãy đồng bộ trước.");
  if (j.base.revision !== b.revision)
    throw Error(
      "Tiến độ đã thay đổi. Hãy mở bản sao riêng để đối chiếu, tránh ghi đè ghi chú hoặc điểm mới.",
    );
  return { ...j, pending: b.pending };
}
