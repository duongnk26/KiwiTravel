import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";
import { openDB } from "idb";
import { boards } from "./storage";
import { useTrip } from "./session";
import type { PlayerId } from "../../shared/game";
import { photoRows } from "./photoRows";
import { captureTime, suggestDay, days, dayLabel } from "./photoDay";
import "./photos.css";
type Pin = {
  visitDay?: number | null;
  id: string;
  station: string;
  slot: PlayerId;
};
type Waiting = Pin & { owner: string; jpeg: string; edited?: boolean };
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
    async <T,>(
      body: {
        op: string;
        id?: string;
        station?: string;
        jpeg?: string;
        visitDay?: number | null;
      },
      signal?: AbortSignal,
    ): Promise<T> => {
      const r = await fetch("/api/photos", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Trip": owner },
        body: JSON.stringify(body),
        signal: signal
          ? AbortSignal.any([signal, AbortSignal.timeout(15000)])
          : AbortSignal.timeout(15000),
      });
      const result = await r.json();
      signal?.throwIfAborted();
      if (!r.ok) {
        if (
          r.status === 401 ||
          r.status === 403 ||
          (r.status === 409 && body.op !== "put")
        ) {
          setPins([]);
          setPending([]);
        } else if (r.status === 404 && body.id)
          setPins((old) => old.filter((p) => p.id !== body.id));
        throw Error(result.error || "Không thể tải ảnh.");
      }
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
            for (const { id, station, jpeg, slot, visitDay, edited } of list) {
              try {
                const saved = await call<{ visitDay?: number | null }>({
                  op: "put",
                  id,
                  station,
                  jpeg,
                  visitDay,
                });
                // A previous upload may have succeeded before its response was lost.
                if (edited && saved.visitDay !== visitDay)
                  await call({ op: "day", id, visitDay });
                // Keep the same ID visible while the queue hands off to the server.
                setPins((old) =>
                  old.some((p) => p.id === id)
                    ? old
                    : [...old, { id, station, slot, visitDay }],
                );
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
  const allowed = (p: Pin) => {
    const e = t.entries[p.station];
    return enabled && (e?.stampedBy || e?.playerStatus[t.active] === "failed");
  };
  const sent = pins.filter(allowed);
  const ids = new Set(sent.map((p) => p.id));
  return {
    owner,
    pins: sent,
    pending: pending.filter(
      (p) =>
        p.owner === owner &&
        p.slot === t.active &&
        allowed(p) &&
        !ids.has(p.id),
    ),
    message,
    busy,
    sync,
    call,
  };
}
async function changeQueue(item: Waiting | string) {
  const db = await queue();
  try {
    if (typeof item === "string") await db.delete("uploads", item);
    else await db.put("uploads", item);
  } finally {
    db.close();
  }
}
export type Album = ReturnType<typeof usePhotos>;
export type Photo = Pin | Waiting;
const stations = boards.flatMap((b) =>
  b.items.map((i) => ({ id: i.id, title: i.title })),
);
const titles = new Map(stations.map((i) => [i.id, i.title]));
const style =
  "w-full rounded-[6px] border-2 border-[var(--vien)] p-2 font-bold";

function DayPicker({
  value,
  disabled,
  change,
  label,
}: {
  value?: number | null;
  disabled: boolean;
  change: (value: number | null) => void;
  label: string;
}) {
  return (
    <select
      className="visit-day"
      aria-label={label}
      disabled={disabled}
      value={value ?? ""}
      onChange={(e) => change(Number(e.target.value) || null)}
    >
      <option value="">Chưa phân ngày</option>
      {days.map((day) => (
        <option key={day} value={day}>
          {dayLabel(day)}
        </option>
      ))}
    </select>
  );
}

function PinForm({ station, album }: { station: string; album: Album }) {
  const { t } = useTrip();
  const [draft, setDraft] = useState<Waiting>();
  const [reading, setReading] = useState(false);
  const [hint, setHint] = useState("");
  const { busy, owner, sync } = album;
  async function prepare(file: File) {
    setReading(true);
    const pinned = new Date().toISOString();
    try {
      if (file.size > 25000000) throw Error("Chọn ảnh dưới 25 MB.");
      const captured = await captureTime(file);
      const completed = t.entries[station]?.completedAt;
      const visitDay = suggestDay(t.startDate, captured, completed, pinned);
      setHint(
        !t.startDate
          ? "Chưa có ngày khởi hành. Chọn ngày hoặc bổ sung trong Sửa hồ sơ."
          : !visitDay
            ? "Ảnh ngoài ngày chuyến đi. Bạn có thể chọn ngày."
            : "Gợi ý theo " +
              (captured
                ? "ngày chụp"
                : completed
                  ? "lúc hoàn thành trạm"
                  : "lúc ghim") +
              " · " +
              dayLabel(visitDay),
      );
      setDraft({
        owner,
        id: crypto.randomUUID(),
        slot: t.active,
        station,
        visitDay,
        jpeg: await compress(file),
      });
    } catch (e) {
      setHint((e as Error).message || "Không đọc được ảnh.");
    } finally {
      setReading(false);
    }
  }
  if (draft)
    return (
      <div className="space-y-2">
        <img
          src={src(draft.jpeg)}
          alt="Ảnh sắp ghim"
          className="w-full max-h-[32dvh] object-contain"
        />
        <p>{hint}</p>
        <DayPicker
          label="Ngày tham quan"
          value={draft.visitDay}
          disabled={busy}
          change={(visitDay) => setDraft({ ...draft, visitDay })}
        />
        <div className="flex gap-2">
          <button
            className={style}
            disabled={busy}
            onClick={() => {
              setDraft(undefined);
              setHint("");
            }}
          >
            Hủy
          </button>
          <button
            className={style + " bg-[var(--lam)] text-white"}
            disabled={busy}
            onClick={() => void sync(() => changeQueue(draft))}
          >
            Ghim ảnh
          </button>
        </div>
      </div>
    );
  return (
    <>
      <label
        className={
          style +
          " block bg-[var(--lam)] text-white text-center focus-within:outline"
        }
      >
        {reading ? "Đang đọc ảnh…" : "Chọn ảnh để ghim"}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={busy || reading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void prepare(file);
          }}
        />
      </label>
      {hint && <p role="alert">{hint}</p>}
    </>
  );
}

// Each dialog owns its requests. Off-screen tiles leave the queue before
// starting, while completed previews live only as long as their visible pin.
export function loader() {
  let active = 0;
  const tasks = new Set<() => Promise<void>>();
  function pump() {
    while (active < 3 && tasks.size) {
      const next = tasks.values().next().value!;
      tasks.delete(next);
      active++;
      void next().finally(() => {
        active--;
        pump();
      });
    }
  }
  return (task: () => Promise<void>) => {
    tasks.add(task);
    pump();
    return () => {
      tasks.delete(task);
    };
  };
}

export function Tile({
  compact,
  pin,
  album,
  schedule,
  open,
}: {
  compact?: number;
  pin: Photo;
  album: Album;
  schedule: ReturnType<typeof loader>;
  open: () => void;
}) {
  const { t } = useTrip();
  const { busy, sync, call } = album;
  const name = t.profiles[pin.slot].name;
  const ref = useRef<HTMLElement>(null);
  const [url, show] = useState("");
  const [error, fail] = useState(false);
  const pending = "jpeg" in pin;
  useEffect(() => {
    if (pending || url || error) return;
    const element = ref.current!;
    const controller = new AbortController();
    let cancel: (() => void) | undefined;
    let started = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (started || controller.signal.aborted) return;
        cancel?.();
        if (entry.isIntersecting)
          cancel = schedule(async () => {
            started = true;
            observer.disconnect();
            try {
              const file = await call<{ jpeg: string }>(
                { op: "thumb", id: pin.id },
                controller.signal,
              );
              if (!controller.signal.aborted) show(src(file.jpeg));
            } catch {
              if (!controller.signal.aborted) fail(true);
            }
          });
      },
      { root: element.closest("dialog, #phoneBody"), rootMargin: "100px 0px" },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancel?.();
      controller.abort();
    };
  }, [pending, pin.id, call, schedule, url, error]);
  const image = pending ? src(pin.jpeg) : url;
  if (compact !== undefined)
    return (
      <figure ref={ref} className="relative min-w-0">
        <button
          type="button"
          className="relative block w-full aspect-square overflow-hidden bg-(--lam-nhat) rounded-[6px] text-xs font-bold"
          aria-label={
            error ? "Thử tải lại ảnh" : "Xem ảnh " + titles.get(pin.station)
          }
          onClick={() => (error ? fail(false) : open())}
        >
          {image ? (
            <img
              className="w-full h-full object-cover"
              src={image}
              alt=""
              onError={() => {
                show("");
                fail(true);
              }}
            />
          ) : error ? (
            "Thử lại"
          ) : (
            "…"
          )}
          {compact > 0 && !error && (
            <span className="absolute inset-0 grid place-items-center bg-black/55 text-white text-lg">
              +{compact}
            </span>
          )}
          {pending && (
            <span className="absolute bottom-0 left-0 right-0 bg-(--muc) text-white">
              Chờ gửi
            </span>
          )}
        </button>
      </figure>
    );
  return (
    <figure className="seal-frame-subtle" ref={ref}>
      <button
        className="frame"
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          open();
        }}
        aria-label={"Xem · " + titles.get(pin.station) + " · " + name}
      >
        {image ? (
          <img
            src={image}
            alt=""
            onError={() => {
              show("");
              fail(true);
            }}
          />
        ) : error ? (
          "Mở ảnh lớn"
        ) : (
          "…"
        )}
        <span
          aria-hidden="true"
          className={pin.slot === "p1" ? "round" : "square"}
        >
          {name.slice(0, 1)}
        </span>
      </button>
      <figcaption>
        <h3 className="hue-serif">{titles.get(pin.station)}</h3>
        {pending && "Chờ gửi · "}
        <strong>{name}</strong>
        {pin.slot === t.active ? (
          <DayPicker
            label={"Ngày tham quan · " + titles.get(pin.station)}
            value={pin.visitDay}
            disabled={busy}
            change={(visitDay) =>
              void sync(async () => {
                if (pending)
                  await changeQueue({ ...pin, visitDay, edited: true });
                else await call({ op: "day", id: pin.id, visitDay });
              })
            }
          />
        ) : (
          <p>{dayLabel(pin.visitDay)}</p>
        )}
      </figcaption>
      {error && !pending && (
        <button className={style} onClick={() => fail(false)}>
          Thử lại ảnh nhỏ
        </button>
      )}
      {pin.slot === t.active && (
        <button
          className="remove"
          disabled={busy}
          onClick={() => {
            if (
              confirm(
                pending
                  ? "Bỏ ảnh đang chờ trên máy này?"
                  : "Xóa ảnh khỏi chuyến của cả hai người?",
              )
            )
              void sync(async () => {
                if (pending) await changeQueue(pin.id);
                else await call({ op: "delete", id: pin.id });
              });
          }}
        >
          {pending ? "Bỏ ảnh chờ" : "Xóa ảnh"}
        </button>
      )}
    </figure>
  );
}

function LargePhoto({
  pin,
  call,
  label,
}: {
  pin: Photo;
  call: Album["call"];
  label: string;
}) {
  const [url, show] = useState("");
  const [error, fail] = useState(false);
  const local = "jpeg" in pin ? pin.jpeg : "";
  useEffect(() => {
    if (local || error) return;
    const controller = new AbortController();
    call<{ jpeg: string }>({ op: "get", id: pin.id }, controller.signal)
      .then((file) => {
        if (!controller.signal.aborted) show(src(file.jpeg));
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [call, pin.id, local, error]);
  if (error)
    return (
      <button className={style} onClick={() => fail(false)}>
        Thử lại ảnh lớn
      </button>
    );
  if (!local && !url) return <p role="status">Đang tải ảnh…</p>;
  return (
    <img
      src={local ? src(local) : url}
      alt={label}
      draggable={false}
      onError={() => fail(true)}
    />
  );
}

function Viewer({
  openStation,
  photos,
  initial,
  album,
  close,
}: {
  openStation?: (id: string) => void;
  photos: Photo[];
  initial: string;
  album: Album;
  close: () => void;
}) {
  const { t } = useTrip();
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const [selected, select] = useState(initial);
  const found = photos.findIndex((p) => p.id === selected);
  // After deletion, keep the next available photo selected across refreshes.
  const index = Math.max(0, found);
  const pin = photos[index];
  if (found < 0) select(pin.id);
  const label = titles.get(pin.station) + " · " + t.profiles[pin.slot].name;
  function move(step: number) {
    const next = photos[index + step];
    if (next) select(next.id);
  }
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="photo-viewer"
      aria-label="Xem ảnh toàn màn hình"
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <header>
        <button disabled={album.busy} onClick={() => void album.sync()}>
          {album.busy ? "Đang làm mới…" : "Làm mới"}
        </button>
        <button onClick={close}>Đóng ảnh</button>
      </header>
      <div
        className="photo-stage"
        onPointerDown={(e) => {
          start.current = e.isPrimary
            ? { x: e.clientX, y: e.clientY, id: e.pointerId }
            : null;
          if (e.isPrimary && !(e.target instanceof HTMLButtonElement))
            e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onPointerUp={(e) => {
          const from = start.current;
          start.current = null;
          if (!from || from.id !== e.pointerId) return;
          const dx = e.clientX - from.x;
          if (
            Math.abs(dx) >= 40 &&
            Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.5
          )
            move(dx < 0 ? 1 : -1);
        }}
      >
        <LargePhoto key={pin.id} pin={pin} call={album.call} label={label} />
      </div>
      <div aria-live="polite" aria-atomic="true">
        <h2 className="hue-serif text-lg font-bold">
          {titles.get(pin.station)}
        </h2>
        {openStation && (
          <button
            className="min-h-11 font-bold"
            onClick={() => openStation(pin.station)}
          >
            Mở trạm →
          </button>
        )}
        <p>
          {t.profiles[pin.slot].name} · {dayLabel(pin.visitDay)}
          {"jpeg" in pin && " · Chờ gửi"} · {index + 1} / {photos.length}
        </p>
        {album.message && <p>{album.message}</p>}
      </div>
      <footer>
        <button disabled={!index} onClick={() => move(-1)}>
          Ảnh trước
        </button>
        <button disabled={index === photos.length - 1} onClick={() => move(1)}>
          Ảnh sau
        </button>
      </footer>
    </dialog>
  );
}

export type AlbumLaunch = {
  day: number | null | "all";
  photoId?: string;
  journal: boolean;
};
export function Photos({
  launch,
  openStation,
  album,
  station,
  close,
}: {
  album: Album;
  launch?: AlbumLaunch;
  openStation?: (id: string) => void;
  station: string | null;
  close: () => void;
}) {
  const { t } = useTrip();
  const { pins, pending, busy, message, sync } = album;
  const ref = useRef<HTMLDialogElement>(null);
  const [schedule] = useState(loader);
  const [selected, view] = useState("");
  useEffect(() => {
    ref.current?.showModal();
    void sync();
  }, [sync]);
  useEffect(() => {
    if (launch?.photoId) view(launch.photoId);
  }, [launch?.photoId]);
  const [filter, setFilter] = useState<number | null | "all">(
    launch ? launch.day : "all",
  );
  const [journal, setJournal] = useState(launch?.journal ?? false);
  const all: Photo[] = [...pins, ...pending].filter(
    (p) => !station || p.station === station,
  );
  const hasUnknown = all.some((p) => !p.visitDay);
  if (filter === null && !hasUnknown) setFilter("all");
  const visible = all.filter(
    (p) => filter === "all" || (p.visitDay ?? null) === filter,
  );
  if (selected && !visible.length) view("");
  const ordered = (list: Photo[]) =>
    photoRows(
      stations.map((i) => i.id),
      list,
      (p) => (p.slot === "p1" ? 0 : 1),
    );
  const groups = journal
    ? [...days, null]
        .map((day) => ({
          title: dayLabel(day),
          rows: stations.flatMap(({ id }) => {
            const atStation = visible.filter(
              (p) => p.station === id && (p.visitDay ?? null) === day,
            );
            return atStation.length
              ? photoRows([id], atStation, (p) => (p.slot === "p1" ? 0 : 1))
              : [];
          }),
        }))
        .filter((group) => group.rows.length)
    : [{ title: "", rows: ordered(visible) }];
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => e.stopPropagation()}
      aria-label="Ảnh kỷ niệm"
      className="photo-album m-auto w-[94%] max-w-[404px] max-h-[92dvh] rounded-[6px] border-2 border-[var(--vien)] bg-white p-3.5 text-sm text-[var(--muc)] backdrop:bg-black/50"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="hue-serif text-xl font-bold">
            {station ? titles.get(station) : "Ảnh kỷ niệm"}
          </h2>
          <button onClick={close} className="p-2 font-bold">
            Đóng
          </button>
        </div>
        {station && !all.some((p) => p.slot === t.active) && (
          <PinForm station={station} album={album} />
        )}
        {!station && (
          <div className="photo-filters">
            <div role="group" aria-label="Cách xem">
              <button aria-pressed={!journal} onClick={() => setJournal(false)}>
                Lưới ảnh
              </button>
              <button aria-pressed={journal} onClick={() => setJournal(true)}>
                Sổ hành trình
              </button>
            </div>
            <div role="group" aria-label="Lọc theo ngày">
              <button
                aria-pressed={filter === "all"}
                onClick={() => setFilter("all")}
              >
                Tất cả
              </button>
              {[...days, ...(hasUnknown ? [null] : [])].map((day) => (
                <button
                  key={dayLabel(day)}
                  aria-pressed={filter === day}
                  onClick={() => setFilter(day)}
                >
                  {dayLabel(day)}
                </button>
              ))}
            </div>
          </div>
        )}
        <p>
          Chỉ hai người trong chuyến xem được ảnh. Mỗi người ghim một ảnh mỗi
          trạm. Ấn trên ảnh chỉ người ghim, không tính vào Bingo.
        </p>
        <p role="status">
          {busy
            ? "Đang cập nhật ảnh…"
            : message || (!visible.length ? "Chưa có ảnh ghim." : "")}
        </p>
        {groups.map(({ title, rows }) => (
          <section
            key={title}
            className={journal ? "space-y-3 day-journal" : "space-y-3"}
          >
            {title && <h3 className="hue-serif text-lg font-bold">{title}</h3>}
            {rows.map((row) => (
              <div key={row[0].id}>
                {journal && (
                  <div className="mb-2">
                    <h4 className="hue-serif text-lg font-bold">
                      {titles.get(row[0].station)}{" "}
                      {openStation && (
                        <button
                          className="text-sm text-(--lam) min-h-11"
                          onClick={() => openStation(row[0].station)}
                        >
                          Mở trạm →
                        </button>
                      )}
                    </h4>
                    {(["p1", "p2"] as const).map((slot) => {
                      const stars = t.entries[row[0].station]?.ratings?.[slot];
                      return stars ? (
                        <span key={slot} className="mr-3">
                          {t.profiles[slot].name} · {stars}/5 ★
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
                <div className="photo-row">
                  {row.map((pin) => (
                    <Tile
                      key={pin.id}
                      pin={pin}
                      album={album}
                      schedule={schedule}
                      open={() => view(pin.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
        <button className={style} disabled={busy} onClick={() => void sync()}>
          Làm mới và gửi lại
        </button>
      </div>
      {selected && visible.length > 0 && (
        <Viewer
          openStation={openStation}
          photos={groups.flatMap((g) => g.rows.flat())}
          initial={selected}
          album={album}
          close={() => view("")}
        />
      )}
    </dialog>
  );
}
