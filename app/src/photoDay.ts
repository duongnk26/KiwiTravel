import { parse } from "exifr";

export const days = [1, 2, 3, 4] as const;
export const dayLabel = (day?: number | null) =>
  day ? "Ngày " + day : "Chưa phân ngày";

// EXIF without an offset records wall time. Treat it as local time in Huế,
// independent of the phone's current zone when the photo is pinned.
export async function captureTime(
  file: Blob | Buffer,
): Promise<string | undefined> {
  try {
    const tags = await parse(file, {
      pick: ["DateTimeOriginal", "OffsetTimeOriginal"],
      reviveValues: false,
      gps: false,
    });
    const parts = /^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d:\d\d)$/.exec(
      tags?.DateTimeOriginal,
    );
    if (!parts) return;
    const [, y, m, d, time] = parts;
    const date = y + "-" + m + "-" + d;
    if (new Date(date).toISOString().slice(0, 10) !== date) return;
    const offset = tags.OffsetTimeOriginal;
    const stamp =
      date + "T" + time + (/^[+-]\d\d:\d\d$/.test(offset) ? offset : "+07:00");
    if (Number.isFinite(Date.parse(stamp))) return stamp;
  } catch {
    // Missing or malformed metadata must not block pinning.
  }
}

export function suggestDay(
  start?: string | null,
  captured?: string,
  completed?: string,
  pinned = new Date().toISOString(),
) {
  if (!start) return null;
  const instant = Date.parse(captured ?? completed ?? pinned);
  const day =
    1 + Math.floor((instant + 7 * 3600000 - Date.parse(start)) / 86400000);
  return day >= 1 && day <= 4 ? day : null;
}
