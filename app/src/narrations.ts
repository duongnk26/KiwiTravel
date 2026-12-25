import catalog from "../../data/hue-narrations.json";
export type Recording = {
  version: number;
  audioUrl: string;
  durationSec: number;
  sizeBytes: number;
};
export type Article = Omit<(typeof catalog)[number], "recording"> & {
  recording: Recording | null;
};
export const articles: Article[] = catalog;
export type StationAudio = Recording & { stationId: string };
declare const __STATION_AUDIO__: StationAudio[];
export const stationAudio = new Map(
  (typeof __STATION_AUDIO__ === "undefined" ? [] : __STATION_AUDIO__).map(
    (t) => [t.stationId, t],
  ),
);
const legacy = articles.flatMap((a) => (a.recording ? [a.recording] : []));
export const recordings: Recording[] = legacy.length
  ? legacy
  : [...stationAudio.values()];
const cacheName = "soan-narrations-v1";
export async function cached(r: Recording) {
  const cache = await caches.open(cacheName);
  const response = await cache.match(r.audioUrl);
  if (!response) return;
  const blob = await response.blob();
  if (blob.size === r.sizeBytes) return blob;
  await cache.delete(r.audioUrl);
}
export async function storedAudio() {
  const cache = await caches.open(cacheName);
  const urls = new Set(
    (await cache.keys()).map((k) => new URL(k.url).pathname),
  );
  const stored = new Set<string>();
  for (const r of recordings) {
    if (!urls.has(r.audioUrl)) continue;
    const response = await cache.match(r.audioUrl);
    if (
      response?.headers.get("X-Audio-Bytes") === String(r.sizeBytes) ||
      (await cached(r))
    )
      stored.add(r.audioUrl);
  }
  return stored;
}
export async function download(r: Recording, signal?: AbortSignal) {
  const response = await fetch(r.audioUrl, { cache: "no-store", signal });
  if (
    !response.ok ||
    !response.headers.get("content-type")?.startsWith("audio/")
  )
    throw Error("audio");
  const blob = await response.blob();
  if (blob.size !== r.sizeBytes) throw Error("size");
  const checksum = r.audioUrl.match(/-([a-f0-9]{64})\.mp3$/)?.[1];
  if (checksum) {
    const bytes = new Uint8Array(
      await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()),
    );
    if (
      Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("") !==
      checksum
    )
      throw Error("checksum");
  }
  signal?.throwIfAborted();
  const cache = await caches.open(cacheName);
  await cache.put(
    r.audioUrl,
    new Response(blob, {
      headers: {
        "Content-Type": "audio/mpeg",
        "X-Audio-Bytes": String(blob.size),
      },
    }),
  );
  if (!(await cached(r))) throw Error("cache");
  // Only retire an older version once its replacement is stored.
  if (checksum) {
    const prefix = r.audioUrl.slice(0, -68);
    for (const req of await cache.keys()) {
      const path = new URL(req.url).pathname;
      if (path !== r.audioUrl && path.startsWith(prefix))
        await cache.delete(req);
    }
  }
}
export async function removeAudio(items: Recording[]) {
  if (items === recordings) {
    await caches.delete(cacheName);
    return;
  }
  const cache = await caches.open(cacheName);
  for (const item of items) await cache.delete(item.audioUrl);
}
export function getLocal(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function saveLocal(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Optional when local storage is unavailable. */
  }
}
