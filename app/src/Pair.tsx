import { AudioPack } from "./AudioPack";
import { BackupPanel } from "./BackupPanel";
import { Readiness } from "./Readiness";
import { resume, type Backup } from "./backup";
import {
  type Journal,
  readJournal,
  editJournal,
  exportQueue,
  project,
  keyFor,
} from "./offline";
import { useState, useRef, useEffect } from "react";
import { initBotId } from "botid/client/core";
import { Context, useTrip } from "./session";
import { boards, fresh, type Trip } from "./storage";
const totalStations = boards.reduce((sum, b) => sum + b.items.length, 0);
import { portraits } from "./portraits";
import { HOME_HERO_SVG } from "./views.js";
import { Phone } from "./Phone";
import type { PlayerId } from "../../shared/game";

if (import.meta.env.PROD && location.protocol === "https:")
  initBotId({
    protect: [
      {
        path: "/api/trips",
        method: "POST",
        advancedOptions: { checkLevel: "basic" },
      },
    ],
  });
export type Snapshot = Pick<
  Trip,
  "tripId" | "startDate" | "active" | "entries" | "profiles"
> & {
  revision: number;
  poll: number;
  idle: number;
  status: string;
  personal:
    | {
        station: string;
        slot: PlayerId;
        note: string | null;
        rating: number | null;
      }[]
    | null;
};
type Mode =
  | "menu"
  | "link"
  | "create"
  | "join"
  | "recover"
  | "profile"
  | "code"
  | "wait"
  | "";
export type Op = {
  stationId: string;
  action: string;
  value?: string | number;
  operationId: string;
};
class RemoteError extends Error {
  constructor(
    public status: number,
    msg: string,
    public reason?: string,
  ) {
    super(msg);
  }
}
async function api<T = unknown>(
  path: string,
  body?: unknown,
  identity = "",
): Promise<T> {
  const r = await fetch("/api/" + path, {
    method: body ? (path === "profile" ? "PATCH" : "POST") : "GET",
    headers: { "Content-Type": "application/json", "X-Trip": identity },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (r.status === 204) return null as T;
  const result = await r.json();
  if (!r.ok) throw new RemoteError(r.status, result.error, result.reason);
  return result;
}
const marker = "soan-online";
export const hasOnlineSession = () =>
  document.cookie.split("; ").includes(marker + "=1");
export function Pair({ trialUnavailable = false } = {}) {
  const trial = useTrip().t;
  const [invitation, setInvitation] = useState(() =>
    new URLSearchParams(location.hash.slice(1)).get("invite"),
  );
  const [t, set] = useState<Trip | null>(null);
  const [mode, show] = useState<Mode>(invitation ? "join" : "");
  const [trialId, tryLocal] = useState(
    trial.screen === "setup" ? "" : trial.tripId,
  );
  const [departure, setDeparture] = useState("");
  const originalDate = useRef("");
  const [name, rename] = useState("");
  const [char, pick] = useState(
    invitation ? portraits[2].id : trial.profiles.p1.char,
  );
  const [host, inviteBy] = useState("");
  const [code, recovery] = useState("");
  const [link, share] = useState("");
  const [qr, image] = useState("");
  const [busy, block] = useState(false);
  const [error, warn] = useState("");
  const [notice, tell] = useState("");
  const [waiting, wait] = useState(false);
  const [browsing, browse] = useState(false);
  const [online, enable] = useState(hasOnlineSession);
  const snapshot = useRef<Snapshot | null>(null);
  const syncing = useRef<Promise<void> | null>(null);
  const journal = useRef<Journal | undefined>(undefined);
  const [saved, report] = useState<Journal>();
  const [offlineMode, disconnect] = useState(!navigator.onLine);
  const [copy, view] = useState<Trip>();
  const edits = useRef(0);
  const epoch = useRef(0);
  useEffect(() => {
    const change = () => disconnect(!navigator.onLine);
    window.addEventListener("offline", change);
    window.addEventListener("online", change);
    return () => {
      window.removeEventListener("offline", change);
      window.removeEventListener("online", change);
    };
  }, []);
  const timer = useRef<number>(0);
  function identity() {
    const s = snapshot.current;
    return s ? s.tripId + ":" + s.active : "";
  }
  function leave() {
    document.cookie = marker + "=; Path=/; Max-Age=0";
    enable(false);
    snapshot.current = null;
    set(null);
    wait(false);
    browse(false);
    clearTimeout(timer.current);
    share("");
    image("");
    epoch.current++;
    journal.current = undefined;
    report(undefined);
    localStorage.removeItem("soan-current");
  }
  function problem(e: unknown) {
    if (e instanceof RemoteError && e.status === 401) {
      leave();
      show("recover");
    }
    warn(
      e instanceof RemoteError
        ? e.message
        : "Kết nối gián đoạn. Hãy kiểm tra mạng và thử lại.",
    );
  }
  function display(j: Journal) {
    const s = j.base,
      old = snapshot.current;
    if (old && keyFor(old) !== keyFor(s)) return;
    const entries = project(j);
    if (old && old.revision < s.revision) {
      const other = s.active === "p1" ? "p2" : "p1";
      for (const e of Object.values(s.entries ?? {})) {
        const before = old.entries?.[e.stationId];
        if (e.stampedBy === other && !before?.stampedBy)
          tell(s.profiles[other].name + " đã đóng ấn.");
        else if (
          e.playerStatus[other] === "failed" &&
          before?.playerStatus[other] !== "failed"
        )
          tell(
            e.playerStatus[s.active] === "failed"
              ? "Ô đã bị khóa."
              : s.profiles[other].name +
                  " chọn chưa đúng · Đến lượt bạn cứu ô!",
          );
      }
    }
    snapshot.current = s;
    journal.current = j;
    report(j);
    wait(s.status === "waiting");
    if (s.status === "active") show((m) => (m === "wait" ? "" : m));
    const blank = fresh();
    set((prev) => ({
      ...(prev ?? blank),
      screen: prev?.screen ?? "home",
      tripId: s.tripId,
      startDate: s.startDate,
      active: s.active,
      profiles: { ...blank.profiles, ...s.profiles },
      entries,
    }));
  }
  async function refresh(force = false) {
    while (syncing.current) {
      if (!force) return syncing.current;
      await syncing.current.catch(() => {});
    }
    const generation = epoch.current;
    async function sync() {
      const old = snapshot.current;
      const s = await api<Snapshot | null>(
        old && !force
          ? "state?since=" +
              old.revision +
              "&trip=" +
              old.tripId +
              "&slot=" +
              old.active
          : "session",
      );
      if (generation !== epoch.current) return;
      const base = s ?? old;
      if (!base) return;
      const id = keyFor(base);
      if (old && id !== keyFor(old)) {
        localStorage.removeItem("soan-current");
        location.reload();
        return;
      }
      // A quiet poll need not rewrite all 79 stations.
      if (!s && journal.current && !journal.current.pending.length) {
        const current = await readJournal(id);
        if (generation !== epoch.current) return;
        if (
          current &&
          !current.pending.length &&
          current.base.revision === old?.revision
        ) {
          journal.current = { ...current, lastSync: Date.now() };
          report(journal.current);
          return;
        }
      }
      const j = await editJournal(id, (prev) => ({
        base: prev && prev.base.revision > base.revision ? prev.base : base,
        pending: prev?.pending ?? [],
        conflicts: prev?.conflicts ?? [],
        lastSync: Date.now(),
      }));
      if (!j || generation !== epoch.current) return;
      localStorage.setItem("soan-current", id);
      if (
        s ||
        j.pending.length ||
        journal.current?.pending.length ||
        j.base.revision !== old?.revision
      )
        display(j);
      else {
        journal.current = j;
        report(j);
      }
      if (!j.pending.length) return;
      const done = new Set<string>(),
        issues: string[] = [];
      for (const op of j.pending.slice(0, 10)) {
        if (generation !== epoch.current) return;
        try {
          await api("actions", op, id);
        } catch (e) {
          if (!(
            e instanceof RemoteError &&
            e.status === 409 &&
            e.reason === "station_conflict"
          ))
            throw e;
          issues.push(op.stationId + " · " + e.message);
        }
        done.add(op.operationId);
      }
      const latest = await api<Snapshot>("session");
      if (generation !== epoch.current || keyFor(latest) !== id) return;
      const next = await editJournal(
        id,
        (prev) =>
          prev && {
            base: prev.base.revision > latest.revision ? prev.base : latest,
            pending: prev.pending.filter((op) => !done.has(op.operationId)),
            conflicts: [...new Set([...prev.conflicts, ...issues])],
            lastSync: Date.now(),
          },
      );
      if (next && generation === epoch.current) {
        display(next);
        if (next.pending.length && navigator.onLine && !document.hidden) {
          clearTimeout(timer.current);
          timer.current = window.setTimeout(retry, 100);
        }
      }
    }
    const request = sync();
    syncing.current = request;
    try {
      await request;
    } finally {
      if (syncing.current === request) syncing.current = null;
    }
  }
  function retry() {
    warn("");
    if (online && !syncing.current) void refresh(true).catch(problem);
  }
  async function send(
    stationId: string,
    action: string,
    value?: string | number,
  ) {
    if (snapshot.current?.status !== "active") {
      tell("Chờ người đồng hành tham gia để bắt đầu chơi.");
      return;
    }
    const id = identity();
    const op = { stationId, action, value, operationId: crypto.randomUUID() };
    edits.current++;
    try {
      const j = await editJournal(id, (prev) => {
        if (!prev) return;
        const last = prev.pending.at(-1);
        if (
          action === "save_note" &&
          last?.stationId === stationId &&
          last.action === action
        )
          prev.pending.pop();
        prev.pending.push(op);
        return prev;
      });
      if (id !== identity()) return;
      if (!j) throw Error();
      display(j);
      clearTimeout(timer.current);
      if (navigator.onLine)
        timer.current = window.setTimeout(
          retry,
          action === "save_note" ? 550 : 0,
        );
    } catch {
      warn("Không lưu được trên máy. Kiểm tra dung lượng rồi thực hiện lại.");
    } finally {
      edits.current--;
    }
  }
  useEffect(() => {
    if (notice) {
      const handle = setTimeout(() => tell(""), 3500);
      return () => clearTimeout(handle);
    }
  }, [notice]);
  useEffect(() => {
    // A QR opened in the existing tab changes only the fragment.
    let sequence = 0;
    function receive() {
      const token = new URLSearchParams(location.hash.slice(1)).get("invite");
      if (!token) return;
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
      const request = ++sequence;
      view(undefined);
      setInvitation(token);
      inviteBy("");
      warn("");
      rename("");
      pick(portraits[2].id);
      show("join");
      api<{ name: string }>("invites/preview", { token })
        .then((v) => {
          if (sequence === request) inviteBy(v.name);
        })
        .catch((e) => {
          if (sequence === request) problem(e);
        });
    }
    window.addEventListener("hashchange", receive);
    window.addEventListener("pageshow", receive);
    receive();
    return () => {
      sequence++;
      window.removeEventListener("hashchange", receive);
      window.removeEventListener("pageshow", receive);
    };
  }, []);
  useEffect(() => {
    if (!online) return;
    let stopped = false,
      last = Date.now(),
      handle = 0,
      backoff = 0;
    function schedule(start: number) {
      clearTimeout(handle);
      if (stopped || document.hidden || !navigator.onLine) return;
      const age = Date.now() - last,
        s = snapshot.current;
      if (age >= 300000) return;
      handle = window.setTimeout(
        tick,
        backoff ||
          Math.max(
            100,
            (age >= 60000
              ? (s?.idle ?? 30000)
              : s?.status === "waiting"
                ? 5000
                : (s?.poll ?? 4000)) -
              (Date.now() - start),
          ),
      );
    }
    async function tick() {
      clearTimeout(handle);
      if (stopped || document.hidden || !navigator.onLine) return;
      const start = Date.now();
      try {
        await refresh();
        if (backoff) warn("");
        backoff = 0;
      } catch (e) {
        problem(e);
        backoff = Math.min(30000, backoff * 2 || 4000);
      }
      schedule(start);
    }
    function wake() {
      last = Date.now();
      void tick();
    }
    function interact() {
      const age = Date.now() - last;
      last = Date.now();
      if (age > 60000) void tick();
    }
    function offline() {
      clearTimeout(handle);
    }
    function reconnect() {
      warn("");
      wake();
    }
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", reconnect);
    window.addEventListener("offline", offline);
    window.addEventListener("pointerdown", interact);
    async function start() {
      const id = localStorage.getItem("soan-current");
      if (id && !snapshot.current) {
        const j = await readJournal(id);
        if (stopped) return;
        if (j && !snapshot.current && keyFor(j.base) === id) display(j);
      }
      if (!navigator.onLine && !snapshot.current)
        warn("Cần kết nối mạng để tải chuyến lần đầu.");
      await tick();
    }
    void start().catch(problem);
    return () => {
      stopped = true;

      clearTimeout(handle);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", reconnect);
      window.removeEventListener("offline", offline);
      window.removeEventListener("pointerdown", interact);
    };
  }, [online]);
  async function perform(fn: () => Promise<void>) {
    if (busy) return;
    if (edits.current || journal.current?.pending.length) {
      tell("Hãy đợi lưu xong thao tác trước khi chuyển phiên.");
      return;
    }
    block(true);
    warn("");
    try {
      await fn();
    } catch (e) {
      problem(e);
    } finally {
      block(false);
    }
  }
  async function issue() {
    const { token } = await api<{ token: string }>("invites", {}, identity());
    const url = location.origin + "/#invite=" + token;
    const q = await import("qrcode");
    image(
      await q.toDataURL(url, {
        width: 240,
        margin: 3,
        color: { dark: "#14283A" },
      }),
    );
    share(url);
  }
  async function submit() {
    const profile = { name: name.trim(), char };
    if (mode === "profile") {
      await api(
        "profile",
        {
          ...profile,
          startDate:
            departure === originalDate.current ? undefined : departure || null,
        },
        identity(),
      );
      await refresh(true);
      show("");
      return;
    }
    if (
      online &&
      !confirm(
        "Đã lưu mã khôi phục của chuyến hiện tại? Chuyển chuyến sẽ đóng phiên này.",
      )
    )
      return;
    const result =
      mode === "recover"
        ? await api<{ code: string }>("recover", { code })
        : mode === "join"
          ? await api<{ code: string }>("join", { token: invitation, profile })
          : await api<{ code: string }>("trips", {
              ...profile,
              startDate: departure || undefined,
            });
    leave();
    recovery(result.code);
    show("code");
    document.cookie = marker + "=1; Path=/; SameSite=Lax; Max-Age=2592000";
    enable(true);
    await refresh(true);
  }
  async function restorePending(b: Backup) {
    if (!navigator.onLine)
      throw Error("Cần mạng để kiểm tra tiến độ trước khi phục hồi.");
    await refresh(true);
    const id = identity();
    if (!id || edits.current) throw Error("Hãy mở lại chuyến và đợi lưu xong.");
    const j = await editJournal(id, (prev) => {
      if (!prev || id !== identity()) throw Error("Phiên đã thay đổi.");
      return resume(prev, b);
    });
    if (j && identity() === id) {
      display(j);
      show("");
      tell("Đã nhập thao tác chờ. Kiểm tra đồng bộ trước khi đi.");
      retry();
    }
  }
  const title = {
    link: "Tham gia chuyến",
    menu: "Chơi hai máy",
    create: "Tạo chuyến mới",
    profile: "Hồ sơ của bạn",
    recover: "Khôi phục chuyến",
    join: "Tham gia chuyến",
    code: "Mã khôi phục cá nhân",
    wait: "Chờ người đồng hành",
    "": "",
  };
  const page = mode || (waiting && !browsing ? "wait" : "");
  const welcome =
    !online && trial.screen === "setup" && trialId !== trial.tripId;
  function createTrip() {
    setDeparture("");
    rename("");
    pick(portraits[0].id);
    show("create");
  }
  function recoverTrip() {
    recovery("");
    show("recover");
  }
  const blocked = !!page || !!(online && !t);
  if (copy && !page)
    return (
      <Context.Provider
        value={{ t: copy, update: (patch) => view({ ...copy, ...patch }) }}
      >
        <Phone
          key="backup"
          online
          readOnly
          manage={() => {
            view(undefined);
            show("menu");
          }}
          send={() => tell("Bản sao chỉ để xem.")}
        />
        {notice && (
          <div role="status" className="pair-status">
            {notice}
          </div>
        )}
      </Context.Provider>
    );
  return (
    <>
      <div className="contents" inert={blocked}>
        {t ? (
          <Context.Provider
            value={{
              t,
              update: (patch) => set((v) => v && { ...v, ...patch }),
            }}
          >
            <Phone
              key={t.tripId + ":" + t.active}
              online
              confirmedEntries={saved && project({ ...saved, pending: [] })}
              blocked={blocked || !!notice}
              send={send}
              manage={() => show("menu")}
            />
          </Context.Provider>
        ) : welcome ? (
          <section id="phoneViewport" className="welcome text-center text-sm">
            <header className="header-men-lam">
              <h1 className="hue-serif text-3xl font-bold mt-4">
                Sổ Ấn Kinh Kỳ
              </h1>
              <p className="mt-1 mb-5 font-semibold text-[var(--lam)]">
                Huế · 4 ngày 3 đêm · {totalStations} trạm
              </p>
              <div dangerouslySetInnerHTML={{ __html: HOME_HERO_SVG }} />
            </header>
            <div className="grid gap-3 px-5 py-6">
              <h2 className="hue-serif text-2xl font-bold">
                Cùng khám phá Huế
              </h2>
              <p className="text-[var(--muc-phu)] mb-2">
                Hai người, mỗi người một điện thoại. Cùng tìm manh mối và đóng
                ấn vào một cuốn sổ chung.
              </p>
              <button className="primary" onClick={createTrip}>
                Tạo chuyến mới
              </button>
              <button onClick={() => show("link")}>
                Tham gia bằng lời mời
              </button>
              <button className="plain" onClick={recoverTrip}>
                Khôi phục chuyến
              </button>
              <div className="border-t-2 border-[var(--vien)] pt-4">
                {trialUnavailable ? (
                  <button onClick={() => location.reload()}>
                    Thử mở lại bản lưu trên máy
                  </button>
                ) : (
                <button
                  className="w-full"
                  onClick={() => tryLocal(trial.tripId)}
                >
                  Thử trên một máy
                </button>
                )}
                <p className="mt-2 text-xs text-[var(--muc-phu)]">
                  Bản thử chỉ lưu trên máy này.
                </p>
              </div>
            </div>
          </section>
        ) : (
          !online && <Phone manage={() => tryLocal("")} />
        )}
      </div>
      {(page || (online && !t)) && (
        <div className="pair-layer">
          <section className="pair-box" role="dialog" aria-modal="true">
            <h2 className="hue-serif text-xl font-bold">
              {title[page] || "Đang mở sổ…"}
            </h2>
            <fieldset disabled={busy}>
              {page === "menu" && (
                <>
                  <AudioPack />
                  <Readiness journal={saved} content={trial.contentVersion} />
                  {saved && (
                    <>
                      <p>
                        Chờ đồng bộ · {saved.pending.length} thao tác
                        <br />
                        Lần đồng bộ cuối ·{" "}
                        {new Date(saved.lastSync).toLocaleString("vi-VN")}
                      </p>
                      <button onClick={retry}>Thử lại</button>
                      {!!saved.pending.length && (
                        <button onClick={() => exportQueue(saved)}>
                          Xuất hàng đợi riêng tư
                        </button>
                      )}
                    </>
                  )}
                  {t ? (
                    <>
                      {waiting && (
                        <button
                          onClick={() => {
                            browse(false);
                            show("");
                          }}
                        >
                          Mời người đồng hành
                        </button>
                      )}
                      <p>
                        {t.profiles[t.active].name} ·{" "}
                        {waiting ? "Chờ ghép máy" : "Đã ghép hai máy"}
                      </p>
                      <button
                        onClick={() => {
                          rename(t.profiles[t.active].name);
                          pick(t.profiles[t.active].char);
                          originalDate.current = t.startDate ?? "";
                          setDeparture(originalDate.current);
                          show("profile");
                        }}
                      >
                        Sửa hồ sơ
                      </button>
                      <button
                        onClick={() =>
                          perform(async () => {
                            if (
                              confirm(
                                "Bạn đã lưu mã khôi phục? Cần mã này để mở lại chuyến.",
                              )
                            ) {
                              await api("logout", {});
                              await editJournal(identity(), () => undefined);
                              leave();
                              show("");
                            }
                          })
                        }
                      >
                        Rời phiên trên máy này
                      </button>
                    </>
                  ) : (
                    <button onClick={createTrip}>Tạo chuyến mới</button>
                  )}
                  <button onClick={recoverTrip}>Khôi phục chuyến</button>
                </>
              )}
              {(page === "menu" || page === "link") && (
                <>
                  <p>
                    Để tham gia, quét QR bằng camera điện thoại hoặc mở liên kết
                    mời.
                  </p>
                  <label>
                    Dán liên kết mời
                    <input
                      className="journal-input"
                      type="url"
                      autoComplete="off"
                      placeholder="https://…/#invite=…"
                      onChange={(event) => {
                        const value = event.currentTarget.value.trim();
                        event.currentTarget.setCustomValidity("");
                        if (!value) return;
                        try {
                          const url = new URL(value);
                          if (
                            url.origin === location.origin &&
                            /^#invite=[a-f0-9]{64}$/.test(url.hash)
                          ) {
                            location.hash = url.hash;
                            return;
                          }
                        } catch {
                          /* A partial link is not a valid invitation. */
                        }
                        event.currentTarget.setCustomValidity(
                          "Hãy dán liên kết mời của phiên bản này.",
                        );
                        event.currentTarget.reportValidity();
                      }}
                    />
                  </label>
                </>
              )}
              {["create", "profile", "join"].includes(page) && (
                <>
                  {page === "create" && (
                    <p>
                      Chọn tên và chân dung của bạn. Sau khi tạo chuyến, bạn sẽ
                      nhận mã QR và liên kết để mời người đồng hành.
                    </p>
                  )}
                  {page === "join" && (
                    <p>
                      {host
                        ? host + " mời bạn cùng khám phá Huế."
                        : "Đang kiểm tra lời mời…"}
                    </p>
                  )}
                  <label>
                    Tên của bạn
                    <input
                      className="journal-input"
                      placeholder="Nhập tên khắc trên ấn"
                      maxLength={14}
                      value={name}
                      onChange={(e) => rename(e.target.value)}
                    />
                  </label>
                  {page !== "join" && (
                    <label>
                      Ngày khởi hành chung (tùy chọn)
                      <input
                        type="date"
                        className="journal-input"
                        value={departure}
                        onChange={(e) => setDeparture(e.target.value)}
                      />
                    </label>
                  )}
                  <p className="font-semibold">Chọn chân dung</p>
                  <div className="grid grid-cols-4 gap-2">
                    {portraits.map((p) => (
                      <button
                        key={p.id}
                        aria-label={p.title}
                        aria-pressed={char === p.id}
                        onClick={() => pick(p.id)}
                        dangerouslySetInnerHTML={{ __html: p.svg }}
                      />
                    ))}
                  </div>
                  <button
                    disabled={!name.trim() || (page === "join" && !host)}
                    onClick={() => perform(submit)}
                  >
                    {page === "profile"
                      ? "Lưu hồ sơ"
                      : page === "join"
                        ? "Tham gia"
                        : "Tạo chuyến"}
                  </button>
                </>
              )}
              {(page === "menu" || (page === "recover" && !online)) && (
                <BackupPanel
                  saved={saved}
                  view={(b) => {
                    view(b.trip);
                    show("");
                  }}
                  restore={restorePending}
                />
              )}
              {page === "recover" && (
                <>
                  <label>
                    Mã cá nhân
                    <input
                      autoComplete="off"
                      value={code}
                      onChange={(e) => recovery(e.target.value)}
                    />
                  </label>
                  <button
                    disabled={!code.trim()}
                    onClick={() => perform(submit)}
                  >
                    Khôi phục
                  </button>
                </>
              )}
              {page === "code" && (
                <>
                  <p>
                    Lưu mã này ở nơi riêng tư. Nếu mất cả phiên và mã, bạn sẽ
                    không thể lấy lại chuyến. Đừng gửi mã cho người đồng hành.
                  </p>
                  <strong className="select-all break-words">{code}</strong>
                  <button
                    onClick={() =>
                      perform(async () => {
                        await navigator.clipboard.writeText(code);
                        tell("Đã sao chép mã.");
                      })
                    }
                  >
                    Sao chép mã
                  </button>
                  <button
                    disabled={!t}
                    onClick={() =>
                      perform(async () => {
                        if (waiting) {
                          browse(false);
                          await issue();
                        }
                        recovery("");
                        show("");
                      })
                    }
                  >
                    Tôi đã lưu mã
                  </button>
                </>
              )}
              {page === "wait" && (
                <>
                  {qr && (
                    <>
                      <img src={qr} alt="QR mời người đồng hành" />
                      <p>Quét trong 10 phút. Mỗi lời mời chỉ dùng một lần.</p>
                      <input
                        readOnly
                        aria-label="Liên kết mời"
                        value={link}
                        onFocus={(e) => e.target.select()}
                      />
                      <button
                        onClick={() =>
                          perform(async () => {
                            await navigator.clipboard.writeText(link);
                            tell("Đã sao chép lời mời.");
                          })
                        }
                      >
                        Sao chép liên kết
                      </button>
                    </>
                  )}
                  <button onClick={() => perform(issue)}>Tạo QR mới</button>
                  <button onClick={() => show("menu")}>Quản lý chuyến</button>
                  <button className="secondary" onClick={() => browse(true)}>
                    Xem sổ trong lúc chờ
                  </button>
                </>
              )}
              {page && page !== "code" && page !== "wait" && (
                <button
                  className="secondary"
                  onClick={() => {
                    warn("");
                    show("");
                  }}
                >
                  Quay lại
                </button>
              )}
            </fieldset>
          </section>
        </div>
      )}
      {saved &&
        !page &&
        (offlineMode || !!saved.pending.length) &&
        !error &&
        !saved.conflicts.length && (
          <button
            className="pair-status sync-chip"
            onClick={() => show("menu")}
          >
            {offlineMode ? "Ngoại tuyến · " : ""}Chờ đồng bộ ·{" "}
            {saved.pending.length}
          </button>
        )}
      {saved && !!saved.conflicts.length && !error ? (
        <div className="pair-status" role="alert">
          Xung đột · {saved.conflicts.join(" ")} Đã áp dụng kết quả máy chủ.{" "}
          <button
            onClick={async () => {
              const j = await editJournal(
                identity(),
                (p) => p && { ...p, conflicts: [] },
              );
              if (j && identity() === keyFor(j.base)) display(j);
            }}
          >
            Đã hiểu
          </button>
        </div>
      ) : (
        (notice || error) && (
          <div role="status" className="pair-status">
            {error || notice}{" "}
            {error && (
              <button onClick={retry}>{online ? "Thử lại" : "Đóng"}</button>
            )}
            {error && saved && !!saved.pending.length && (
              <button onClick={() => exportQueue(saved)}>
                {" "}
                · Xuất hàng đợi
              </button>
            )}
          </div>
        )
      )}
    </>
  );
}
