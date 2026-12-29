import { useEffect, useState, useSyncExternalStore } from "react";
import data from "../../data/hue-stations.json";
import {
  download,
  removeAudio,
  storedAudio,
  recordings,
  stationAudio,
  type Recording,
} from "./narrations";
import "./narration.css";

const groups = [
  { id: "all", name: "Tất cả", items: recordings },
  ...[...data.historicalSites, ...Object.values(data.extraCategories)]
    .map((g) => ({
      id: g.id,
      name: g.name,
      items: g.items.flatMap(({ id }) => {
        const r = stationAudio.get(id);
        return r && recordings.includes(r) ? [r] : [];
      }),
    }))
    .filter((g) => g.items.length),
];
const mb = (items: Recording[]) =>
  (items.reduce((sum, r) => sum + r.sizeBytes, 0) / 1e6).toLocaleString(
    "vi-VN",
    { maximumFractionDigits: 2 },
  ) + " MB";

// Keep one transfer alive while the user navigates between the map and settings.
type State = {
  stored?: Set<string>;
  job?: {
    group: string;
    done: number;
    total: number;
    controller?: AbortController;
  };
  error?: string;
  result?: string;
};
let state: State = {};
const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function publish(next: State) {
  state = next;
  listeners.forEach((fn) => fn());
}
async function refresh() {
  const before = state;
  if (state.job || !recordings.length) return;
  try {
    const stored = await storedAudio();
    if (before === state) publish({ stored });
  } catch {
    if (before === state)
      publish({ error: "Không truy cập được bộ nhớ ngoại tuyến." });
  }
}
async function transfer(group: string, items: Recording[], remove = false) {
  if (state.job || !state.stored) return;
  const controller = remove ? undefined : new AbortController();
  const job = { group, total: items.length, done: 0, controller };
  const stored = new Set(state.stored);
  publish({ stored, job });
  let failed = 0;
  try {
    if (remove) {
      await removeAudio(items);
      publish({ stored: await storedAudio() });
      return;
    }
    for (const r of items) {
      if (controller?.signal.aborted) break;
      try {
        await download(r, controller?.signal);
        stored.add(r.audioUrl);
      } catch {
        if (controller?.signal.aborted) break;
        failed++;
      }
      publish({
        stored: new Set(stored),
        job: { ...job, done: state.job!.done + 1 },
      });
    }
    publish({
      stored,
      result: group,
      error: failed
        ? "Chưa tải được " + failed + " bài. Kiểm tra mạng và dung lượng máy."
        : undefined,
    });
  } catch {
    publish({ stored, error: "Chưa thể xóa gói. Hãy kiểm tra bộ nhớ máy." });
  } finally {
    window.dispatchEvent(new Event("audio-cache-changed"));
  }
}
const snapshot = () => state;
export function AudioPack({ compact = false }: { compact?: boolean }) {
  const [selection, select] = useState("all");
  const { stored, job, error, result } = useSyncExternalStore(
    subscribe,
    snapshot,
  );
  useEffect(() => {
    void refresh();
  }, []);
  if (!recordings.length) return null;
  if (!stored)
    return error ? (
      <section className="narration audio-pack">
        <p role="alert">{error}</p>
        <div className="listen-controls">
          <button onClick={() => void refresh()}>Thử lại</button>
        </div>
      </section>
    ) : null;
  const group =
    groups.find((g) => g.id === (job?.group ?? selection)) ?? groups[0];
  const missing = group.items.filter((r) => !stored.has(r.audioUrl));
  const count = group.items.length - missing.length;
  const busy = !!job;
  const controls = (
    <section className="narration audio-pack">
      <div className="listen-controls">
        <strong>Nghe offline</strong>
        {groups.length > 1 ? (
          <select
            aria-label="Gói thuyết minh"
            disabled={busy}
            value={group.id}
            onChange={(e) => select(e.target.value)}
          >
            {groups.map((g) => (
              <option value={g.id} key={g.id}>
                {g.name} · {g.items.length} bài
              </option>
            ))}
          </select>
        ) : (
          <span>{recordings.length} bài</span>
        )}
      </div>
      <p>Tải trước trên từng máy để nghe khi không có mạng.</p>
      <p role="status">
        {job
          ? job.controller
            ? `Đang tải ${job.done}/${job.total} bài`
            : "Đang xóa…"
          : missing.length
            ? `Đã lưu ${count}/${group.items.length} bài · Tải thêm ${mb(missing)}`
            : "Đã tải đủ trên máy này."}
      </p>
      {job?.controller && (
        <progress aria-label="Tiến độ tải" value={job.done} max={job.total} />
      )}
      {error && (!result || result === group.id) && <p role="alert">{error}</p>}
      <div className="listen-controls">
        {busy ? (
          job.controller && (
            <button onClick={() => job.controller?.abort()}>Dừng tải</button>
          )
        ) : (
          <>
            {!!missing.length && (
              <button
                className="download-audio"
                onClick={() => void transfer(group.id, missing)}
              >
                {error && result === group.id
                  ? "Thử tải lại"
                  : "Tải thuyết minh"}
              </button>
            )}
            {!!count && (
              <button
                onClick={() => void transfer(group.id, group.items, true)}
              >
                Xóa gói audio
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
  if (!compact) return controls;
  const remaining = recordings.filter((r) => !stored.has(r.audioUrl));
  return (
    <details className="audio-offer">
      <summary>
        Nghe offline ·{" "}
        {job
          ? job.controller
            ? `Đang tải ${job.done}/${job.total}`
            : "Đang xóa…"
          : error
            ? "Kiểm tra gói tải"
            : remaining.length
              ? `Có thể tải sau (${mb(remaining)})`
              : "Đã tải đủ"}
      </summary>
      {controls}
    </details>
  );
}
