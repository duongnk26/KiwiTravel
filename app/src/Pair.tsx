import { useState, useRef, useEffect } from "react";
import { initBotId } from "botid/client/core";
import { Context, useTrip } from "./session";
import { fresh, type Trip } from "./storage";
import { portraits } from "./portraits";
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
type Snapshot = Pick<Trip, "tripId" | "active" | "entries" | "profiles"> & {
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
  "menu" | "create" | "join" | "recover" | "profile" | "code" | "wait" | "";
type Op = {
  stationId: string;
  action: string;
  value?: string | number;
  operationId: string;
};
class RemoteError extends Error {
  constructor(
    public status: number,
    msg: string,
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
  if (!r.ok) throw new RemoteError(r.status, result.error);
  return result;
}
const marker = "soan-online";
export function Pair() {
  const trial = useTrip().t;
  const [invitation, setInvitation] = useState(() =>
    new URLSearchParams(location.hash.slice(1)).get("invite"),
  );
  const [t, set] = useState<Trip | null>(null);
  const [mode, show] = useState<Mode>(invitation ? "join" : "");
  const [name, rename] = useState(invitation ? "An" : trial.profiles.p1.name);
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
  const [online, enable] = useState(() =>
    document.cookie.split("; ").includes(marker + "=1"),
  );
  const snapshot = useRef<Snapshot | null>(null);
  const syncing = useRef<Promise<void> | null>(null);
  const drafts = useRef(new Map<string, string>());
  const queue = useRef<Op[]>([]);
  const writing = useRef(false);
  const [retry, failed] = useState(false);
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
    drafts.current.clear();
    queue.current = [];
    failed(false);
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
  async function refresh(force = false) {
    if (syncing.current) {
      await syncing.current;
      if (!force) return;
    }
    const task = async () => {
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
      if (!s || old !== snapshot.current) return;
      if (old && (old.tripId !== s.tripId || old.active !== s.active)) {
        location.reload();
        return;
      }
      if (old && old.revision > s.revision) return;
      const blank = fresh();
      const entries = { ...blank.entries, ...s.entries };
      for (const a of s.personal ?? []) {
        const e = entries[a.station];
        if (a.note !== null && a.slot === s.active) e.notes[s.active] = a.note;
        if (a.rating) (e.ratings ??= {})[a.slot] = a.rating;
      }
      for (const [id, v] of drafts.current) entries[id].notes[s.active] = v;
      if (old) {
        const changed = Object.values(entries).find((e) => {
          const before = old.entries?.[e.stationId];
          return (
            (e.stampedBy && e.stampedBy !== s.active && !before?.stampedBy) ||
            (["p1", "p2"] as const).some(
              (p) =>
                p !== s.active &&
                e.playerStatus[p] === "failed" &&
                before?.playerStatus[p] !== "failed",
            )
          );
        });
        if (changed)
          tell(
            changed.stampedBy
              ? s.profiles[changed.stampedBy].name + " đã đóng ấn."
              : changed.playerStatus[s.active] === "failed"
                ? "Ô đã bị khóa."
                : "Đến lượt bạn cứu ô.",
          );
      }
      snapshot.current = s;
      wait(s.status === "waiting");
      if (s.status === "active") show((m) => (m === "wait" ? "" : m));
      set((prev) => ({
        ...(prev ?? blank),
        screen: prev?.screen ?? "home",
        tripId: s.tripId,
        active: s.active,
        profiles: { ...blank.profiles, ...s.profiles },
        entries,
      }));
    };
    const pending = task();
    syncing.current = pending;
    try {
      await pending;
    } finally {
      if (syncing.current === pending) syncing.current = null;
    }
  }
  async function flush() {
    if (writing.current || !snapshot.current) return;
    clearTimeout(timer.current);
    writing.current = true;
    failed(false);
    let interrupted = false;
    try {
      while (queue.current.length) {
        const op = queue.current[0];
        try {
          await api("actions", op, identity());
        } catch (e) {
          if (
            !(e instanceof RemoteError) ||
            e.status >= 500 ||
            e.status === 401 ||
            e.status === 429
          )
            throw e;
          tell(e.message);
        }
        if (queue.current[0] !== op) return;
        queue.current.shift();
        if (
          op.action === "save_note" &&
          !queue.current.some(
            (q) => q.stationId === op.stationId && q.action === "save_note",
          )
        )
          drafts.current.delete(op.stationId);
      }
      await refresh(true);
    } catch (e) {
      interrupted = true;
      failed(true);
      problem(e);
    } finally {
      writing.current = false;
      if (!interrupted && queue.current.length && navigator.onLine)
        timer.current = window.setTimeout(() => {
          if (!document.hidden) void flush();
        }, 5000);
    }
  }
  function send(stationId: string, action: string, value?: string | number) {
    if (snapshot.current?.status !== "active") {
      tell("Chờ người đồng hành tham gia để bắt đầu chơi.");
      return;
    }
    const note = action === "save_note";
    if (note) {
      drafts.current.set(stationId, String(value));
      const last = queue.current.at(-1);
      if (
        last?.stationId === stationId &&
        last.action === action &&
        !writing.current &&
        !retry
      )
        queue.current.pop();
    }
    queue.current.push({
      stationId,
      action,
      value,
      operationId: crypto.randomUUID(),
    });
    clearTimeout(timer.current);
    if (note) timer.current = window.setTimeout(flush, 550);
    else void flush();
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
      setInvitation(token);
      inviteBy("");
      warn("");
      rename("An");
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
    function unsaved(e: BeforeUnloadEvent) {
      if (queue.current.length) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", unsaved);
    function offline() {
      clearTimeout(handle);
      warn("Đang mất mạng. Thao tác chưa gửi cần được thử lại.");
    }
    function reconnect() {
      warn("");
      wake();
      if (queue.current.length) void flush();
    }
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", reconnect);
    window.addEventListener("offline", offline);
    window.addEventListener("pointerdown", interact);
    void tick();
    return () => {
      stopped = true;
      window.removeEventListener("beforeunload", unsaved);
      clearTimeout(handle);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", reconnect);
      window.removeEventListener("offline", offline);
      window.removeEventListener("pointerdown", interact);
    };
  }, [online]);
  async function perform(fn: () => Promise<void>) {
    if (busy) return;
    if (queue.current.length) {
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
    const profile = { name, char };
    if (mode === "profile") {
      await api("profile", profile, identity());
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
          : await api<{ code: string }>("trips", profile);
    leave();
    recovery(result.code);
    show("code");
    document.cookie = marker + "=1; Path=/; SameSite=Lax; Max-Age=2592000";
    enable(true);
    await refresh(true);
  }
  const title = {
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
  const blocked = !!page || !!(online && !t);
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
              key={t.tripId}
              online
              send={send}
              manage={() => show("menu")}
            />
          </Context.Provider>
        ) : (
          <Phone manage={() => show("menu")} />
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
                    <button
                      onClick={() => {
                        rename(trial.profiles.p1.name);
                        pick(trial.profiles.p1.char);
                        show("create");
                      }}
                    >
                      Tạo chuyến mới
                    </button>
                  )}
                  <button
                    onClick={() => {
                      recovery("");
                      show("recover");
                    }}
                  >
                    Khôi phục chuyến
                  </button>
                  <p>
                    Để tham gia, quét QR bằng camera điện thoại hoặc mở liên kết
                    mời.
                  </p>
                </>
              )}
              {["create", "profile", "join"].includes(page) && (
                <>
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
                      maxLength={14}
                      value={name}
                      onChange={(e) => rename(e.target.value)}
                    />
                  </label>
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
      {(notice || error) && (
        <div role="status" className="pair-status">
          {error || notice}{" "}
          {error && (
            <button
              onClick={() => {
                warn("");
                if (retry) void flush();
                else if (online) void refresh(true).catch(problem);
              }}
            >
              {online ? "Thử lại" : "Đóng"}
            </button>
          )}
        </div>
      )}
    </>
  );
}
