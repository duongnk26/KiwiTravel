import { useState, useEffect, useRef, useCallback } from "react";
import { openDB } from "idb";
import { boards } from "./storage";
import { useTrip } from "./session";
import type { PlayerId } from "../../shared/game";
type Pin = { id: string; station: string; slot: PlayerId };
type Waiting = Pin & { owner: string; jpeg: string };
const queue = () =>
  openDB("soan-photos", 1, {
    upgrade(db) {
      db.createObjectStore("uploads", { keyPath: "id" }).createIndex(
        "owner",
        "owner",
      );
    },
  });
const src = (jpeg: string) => "data:image/jpeg;base64," + jpeg;
async function compress(file: File) {
  if (file.size > 25000000) throw Error("Chọn ảnh dưới 25 MB.");
  const img = new Image(),
    url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    for (const size of [1280, 960, 720, 480]) {
      const scale = Math.min(1, size / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      canvas
        .getContext("2d")!
        .drawImage(img, 0, 0, canvas.width, canvas.height);
      const jpeg = canvas.toDataURL("image/jpeg", 0.81).split(",")[1];
      if (jpeg && jpeg.length <= 400000) return jpeg;
    }
  } finally {
    URL.revokeObjectURL(url);
  }
  throw Error("Không nén được ảnh.");
}
export function usePhotos(enabled: boolean) {
  const { t } = useTrip();
  const owner = t.tripId + ":" + t.active;
  const [pins, setPins] = useState<Pin[]>([]);
  const [pending, setPending] = useState<Waiting[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const running = useRef(Promise.resolve());
  const call = useCallback(
    async <T,>(body: object): Promise<T> => {
      const r = await fetch("/api/photos", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Trip": owner },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
      });
      const result = await r.json();
      if (!r.ok) throw Error(result.error || "Không thể tải ảnh.");
      return result;
    },
    [owner],
  );
  const sync = useCallback(
    async (change?: () => Promise<void>) => {
      if (!enabled) return;
      running.current = running.current.then(async () => {
        setBusy(true);
        setMessage("");
        try {
          const db = await queue();
          try {
            await change?.();
            const read = async () => {
              const list: Waiting[] = await db.getAllFromIndex(
                "uploads",
                "owner",
                owner,
              );
              setPending(list);
              return list;
            };
            const list = await read();
            if (!navigator.onLine) {
              setMessage("Ngoại tuyến · Ảnh chờ sẽ gửi khi có mạng.");
              return;
            }
            for (const { id, station, jpeg } of list) {
              try {
                await call({ op: "put", id, station, jpeg });
                await db.delete("uploads", id);
                await read();
              } catch (e) {
                setMessage((e as Error).message);
                if (!navigator.onLine) break;
              }
            }
            setPins(await call<Pin[]>({ op: "list" }));
          } finally {
            db.close();
          }
        } catch (e) {
          setMessage((e as Error).message || "Không thể tải ảnh.");
        } finally {
          setBusy(false);
        }
      });
      return running.current;
    },
    [enabled, owner, call],
  );
  const recap = t.screen === "recap";
  const ready =
    !!t.open &&
    !!(
      t.entries[t.open]?.stampedBy ||
      t.entries[t.open]?.playerStatus[t.active] === "failed"
    );
  useEffect(() => {
    if (!enabled) return;
    const run = () => void sync();
    run();
    window.addEventListener("online", run);
    return () => window.removeEventListener("online", run);
  }, [enabled, sync, recap, ready]);
  useEffect(() => {
    if (!pending.length) return;
    let retries = 0;
    const timer = setInterval(() => {
      if (navigator.onLine && !document.hidden) {
        void sync();
        if (++retries >= 3) clearInterval(timer);
      }
    }, 60000);
    return () => clearInterval(timer);
  }, [pending.length, sync]);
  return { owner, pins, pending, message, busy, sync, call };
}
async function changeQueue(item: Waiting | string) {
  const db = await queue();
  try {
    if (typeof item === "string") await db.delete("uploads", item);
    else await db.add("uploads", item);
  } finally {
    db.close();
  }
}
export function Photos({
  album,
  station,
  close,
}: {
  album: ReturnType<typeof usePhotos>;
  station: string | null;
  close: () => void;
}) {
  const { t } = useTrip();
  const { pins, pending, busy, message, sync, owner, call } = album;
  const ref = useRef<HTMLDialogElement>(null);
  const [selected, view] = useState<{ id: string; url: string }>();
  const [error, report] = useState("");
  useEffect(() => {
    ref.current?.showModal();
    void sync();
  }, [sync]);
  const filter = (p: Pin) => !station || p.station === station;
  const label = (p: Pin) =>
    boards
      .find((b) => b.items.some((i) => i.id === p.station))
      ?.items.find((i) => i.id === p.station)?.title +
    " · " +
    t.profiles[p.slot].name;
  const style =
    "w-full rounded-[6px] border-2 border-[var(--vien)] p-2 font-bold";
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => e.stopPropagation()}
      aria-label="Ảnh kỷ niệm"
      className="m-auto w-[92%] max-w-sm rounded-[6px] border-2 border-[var(--vien)] bg-white p-4 text-sm text-[var(--muc)] backdrop:bg-black/50"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="hue-serif text-xl font-bold">Ảnh kỷ niệm</h2>
          <button onClick={close} className="p-2 font-bold">
            Đóng
          </button>
        </div>
        <p>
          Chỉ hai người trong chuyến xem được ảnh. Mỗi người ghim một ảnh mỗi
          trạm. Ảnh được nén và bỏ vị trí trước khi gửi.
        </p>
        {station &&
          ![...pins, ...pending].some(
            (p) => filter(p) && p.slot === t.active,
          ) && (
            <label
              className={
                style + " block bg-[var(--lam)] text-white text-center"
              }
            >
              Chọn ảnh để ghim
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file)
                    void sync(async () =>
                      changeQueue({
                        owner,
                        id: crypto.randomUUID(),
                        slot: t.active,
                        station,
                        jpeg: await compress(file),
                      }),
                    );
                }}
              />
            </label>
          )}
        <p role="status">
          {busy
            ? "Đang cập nhật ảnh…"
            : error ||
              message ||
              (![...pins, ...pending].some(filter) ? "Chưa có ảnh ghim." : "")}
        </p>
        {pending.filter(filter).map((p) => (
          <div key={p.id}>
            Chờ gửi · {label(p)}
            <img src={src(p.jpeg)} alt={label(p)} />
            <button
              className={style}
              disabled={busy}
              onClick={() => {
                if (confirm("Bỏ ảnh đang chờ trên máy này?"))
                  void sync(() => changeQueue(p.id));
              }}
            >
              Bỏ ảnh chờ
            </button>
          </div>
        ))}
        {pins.filter(filter).map((p) => (
          <div key={p.id}>
            <button
              className={style}
              disabled={busy}
              onClick={async () => {
                report("");
                try {
                  view({
                    id: p.id,
                    url: src(
                      (await call<{ jpeg: string }>({ op: "get", id: p.id }))
                        .jpeg,
                    ),
                  });
                } catch (e) {
                  report((e as Error).message);
                }
              }}
            >
              Xem · {label(p)}
            </button>
            {selected?.id === p.id && (
              <>
                <img src={selected.url} alt={label(p)} />
                {p.slot === t.active && (
                  <button
                    className={style}
                    disabled={busy}
                    onClick={() => {
                      if (confirm("Xóa ảnh khỏi chuyến của cả hai người?"))
                        void sync(async () => {
                          await call({ op: "delete", id: p.id });
                          view(undefined);
                        });
                    }}
                  >
                    Xóa ảnh
                  </button>
                )}
              </>
            )}
          </div>
        ))}
        <button
          className={style}
          disabled={busy}
          onClick={() => {
            report("");
            void sync();
          }}
        >
          Làm mới và gửi lại
        </button>
      </div>
    </dialog>
  );
}
