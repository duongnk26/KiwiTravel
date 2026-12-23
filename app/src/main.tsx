import { createRoot } from "react-dom/client";
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import {
  applyGameAction,
  buildBingoLines,
  getBoardStats,
  getStationView,
  locked,
  other,
  players,
  type Action,
  type PlayerId,
} from "../../shared/game";
import { board, canSwitch, fresh, load, save, type Trip } from "./storage";
import { portraits } from "./portraits";
import "@fontsource-variable/source-serif-4";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "./style.css";

type Session = {
  t: Trip;
  update: (change: Partial<Trip>, draft?: boolean) => void;
};
const Context = createContext<Session>(null!);
const useTrip = () => useContext(Context);
const title = "Lăng Minh Mạng";
const number = (n: number) => String(n).padStart(2, "0");
function Portrait({ id }: { id: string }) {
  const c = portraits.find((c) => c.id === id)!;
  return (
    <span className="portrait" dangerouslySetInnerHTML={{ __html: c.svg }} />
  );
}
function Header() {
  return (
    <header>
      <div>Huế · 4 ngày 3 đêm</div>
      <h1>
        Sổ Ấn
        <br />
        Kinh Kỳ
      </h1>
      <svg viewBox="0 0 200 135" aria-hidden="true">
        <path
          fill="#fff"
          opacity=".15"
          d="M0 123Q45 35 102 100Q160 32 200 78V135H0Z"
        />
        <circle cx="142" cy="42" r="26" fill="#E3ECF6" />
        <g fill="#14283A" stroke="#E3ECF6" strokeWidth="1.6">
          <path d="M22 133V98H184V133M6 133H200" />
          {[45, 104, 160].map((x) => (
            <path key={x} d={`M${x - 11} 132v-13a11 11 0 1 1 22 0v13`} />
          ))}
          {[42, 104, 166].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M-24 96V68H24V96M-14 96V73M0 96V73M14 96V73M-35 65Q-22 71-13 54H13Q22 71 35 65L29 73H-29Z" />
            </g>
          ))}
          <path d="M69 92V51H139V92M86 89V54M104 89V54M122 89V54M56 47Q78 57 90 30H118Q130 57 152 47L144 56H64ZM51 76Q78 85 88 61H120Q130 85 157 76L148 85H60ZM14 92H192V99H14Z" />
        </g>
      </svg>
    </header>
  );
}
function Seal({ p }: { p: PlayerId }) {
  const { t } = useTrip();
  return (
    <span className={"seal " + p}>
      {t.profiles[p].name.slice(0, 1).toUpperCase()}
    </span>
  );
}
function Setup() {
  const { t, update } = useTrip();
  const [slot, pick] = useState<PlayerId>("p1");
  const profile = t.profiles[slot];
  const change = (patch: Partial<typeof profile>) =>
    update(
      { profiles: { ...t.profiles, [slot]: { ...profile, ...patch } } },
      true,
    );
  function start() {
    const { p1, p2 } = t.profiles;
    update({
      screen: "home",
      profiles: {
        p1: { ...p1, name: p1.name.trim() || "Minh" },
        p2: { ...p2, name: p2.name.trim() || "An" },
      },
    });
  }
  return (
    <>
      <h2>Chọn nhân vật</h2>
      <p>Mỗi người mang một dấu triện riêng.</p>
      <div className="pair">
        {players.map((p) => (
          <button
            key={p}
            className={"person " + p}
            aria-pressed={slot === p}
            onClick={() => pick(p)}
          >
            <Seal p={p} />
            {t.profiles[p].name || "Người " + p[1]}
          </button>
        ))}
      </div>
      <label>
        Tên khắc trên ấn
        <input
          key={slot}
          maxLength={14}
          defaultValue={profile.name}
          onChange={(e) => change({ name: e.target.value })}
        />
      </label>
      <div className="pair">
        {portraits.map((c) => (
          <button
            key={c.id}
            className={"character " + slot}
            aria-pressed={profile.char === c.id}
            onClick={() => change({ char: c.id })}
          >
            <Portrait id={c.id} />
            {c.title}
          </button>
        ))}
      </div>
      <button className="primary" onClick={start}>
        Mở sổ ấn →
      </button>
    </>
  );
}
function Book() {
  const { t, update } = useTrip();
  const { entries, active } = t;
  const stats = getBoardStats(board, entries);
  const home = t.screen === "home";
  const next = board.items.find((i) => i.id === stats.next);
  return (
    <>
      <div className="flex justify-between items-center">
        <button
          className="link"
          onClick={() => update({ screen: home ? "setup" : "home" })}
        >
          ‹ {home ? "Hồ sơ" : "Trang chủ"}
        </button>
        <small>Chuyến thử · Lưu trên máy</small>
      </div>
      <div className="pair">
        {players.map((p) => (
          <button
            key={p}
            disabled={!canSwitch}
            className={"person " + p}
            aria-pressed={active === p}
            onClick={() => update({ active: p })}
          >
            <Portrait id={t.profiles[p].char} />
            <span>
              {t.profiles[p].name}
              <small>
                {Object.values(entries).filter((e) => e.stampedBy === p).length}{" "}
                ấn
              </small>
            </span>
          </button>
        ))}
      </div>
      {canSwitch && (
        <small>
          Chạm tên để đổi lượt · Đang chơi · {t.profiles[active].name}
        </small>
      )}
      <section>
        <h2>{title}</h2>
        <p>
          {stats.done}/9 ấn · {stats.won.length}/{stats.total} Bingo ·{" "}
          {stats.failed} ô khóa
        </p>
        <div className="flex gap-1 my-3">
          {board.items.map((i) => (
            <span
              key={i.id}
              className={"segment " + (entries[i.id].stampedBy || "")}
            />
          ))}
        </div>
        {home ? (
          <>
            <p>
              {next ? "Trạm kế tiếp · " + next.title : "Đã kết thúc hành trình"}
            </p>
            <button
              className="primary"
              onClick={() => update({ screen: "board" })}
            >
              {stats.done || stats.failed ? "Tiếp tục" : "Mở bảng Bingo"} →
            </button>
          </>
        ) : (
          <>
            {[0, 1, 2].map((row) => {
              const line = stats.won.find(
                (l) => l.label === "Hàng " + (row + 1),
              );
              return (
                <div key={row} className={line ? "winning" : ""}>
                  {line && <strong>BINGO · HÀNG {row + 1}</strong>}
                  <div className="grid grid-cols-3 gap-1.5 my-1.5">
                    {board.items.slice(row * 3, row * 3 + 3).map((i) => {
                      const e = entries[i.id],
                        p = e.stampedBy,
                        failed = players.find(
                          (p) => e.playerStatus[p] === "failed",
                        );
                      return (
                        <button
                          key={i.id}
                          className={
                            "tile " +
                            (p ||
                              (locked(e)
                                ? "locked"
                                : stats.next === i.id
                                  ? "next"
                                  : ""))
                          }
                          onClick={() => update({ open: i.id })}
                        >
                          <span className="flex items-center justify-between">
                            <span>{number(i.order)}</span>
                            {p ? (
                              <Seal p={p} />
                            ) : locked(e) ? (
                              "✕"
                            ) : stats.next === i.id ? (
                              "→"
                            ) : (
                              "◇"
                            )}
                          </span>
                          {i.title}
                          <small>
                            {p
                              ? t.profiles[p].name
                              : locked(e)
                                ? "Không đạt"
                                : failed
                                  ? "Chờ " + t.profiles[other(failed)].name
                                  : stats.next === i.id
                                    ? "Kế tiếp"
                                    : ""}
                          </small>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {stats.won.length > 0 && (
              <p>Bingo · {stats.won.map((l) => l.label).join(", ")}</p>
            )}
            {stats.blocked.length > 0 && (
              <p>Đường khóa · {stats.blocked.map((l) => l.label).join(", ")}</p>
            )}
            {next ? (
              <button
                className="primary"
                onClick={() => update({ open: next.id })}
              >
                Trạm kế tiếp · {next.title} →
              </button>
            ) : (
              <h3>Đã kết thúc hành trình</h3>
            )}
          </>
        )}
      </section>
      {home && (
        <button
          className="link"
          onClick={() => {
            if (confirm("Xóa tiến độ chuyến thử trên máy này?"))
              update(fresh());
          }}
        >
          Đặt lại chuyến thử
        </button>
      )}
      {t.open && <Station key={t.open + active} id={t.open} />}
    </>
  );
}
function Station({ id }: { id: string }) {
  const { t, update } = useTrip();
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirming, ask] = useState(false);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const p = t.active,
    q = other(p),
    name = t.profiles[p].name,
    partner = t.profiles[q].name;
  const item = board.items.find((i) => i.id === id)!,
    e = t.entries[id];
  const v = getStationView(e, p, item),
    rescue = e.playerStatus[q] === "failed";
  const next = getBoardStats(board, t.entries).next;
  const change = (entry: typeof e, draft = false) =>
    update({ entries: { ...t.entries, [id]: entry } }, draft);
  const act = (a: Action) => change(applyGameAction(e, p, a));
  const close = () => update({ open: null });
  return (
    <dialog
      ref={dialog}
      aria-label={item.title}
      onCancel={(ev) => {
        ev.preventDefault();
        if (confirming) ask(false);
        else close();
      }}
    >
      <div className="flex justify-between items-center">
        <small>
          Trạm {number(item.order)} · {name}
        </small>
        <button aria-label="Đóng" onClick={close}>
          ✕
        </button>
      </div>
      <h2>{item.title}</h2>
      {e.stampedBy ? (
        <h3>Đã đóng ấn · {t.profiles[e.stampedBy].name}</h3>
      ) : locked(e) ? (
        <h3>✕ Không đạt</h3>
      ) : rescue ? (
        <h3>Lượt cứu ô · {name}</h3>
      ) : null}
      <h3>Quan sát tại chỗ</h3>
      <p>{item.spot}</p>
      {(!e.stampedBy || v.decode) && (
        <label>
          Ghi chú riêng (tùy chọn)
          <textarea
            defaultValue={v.note}
            onChange={(event) =>
              change(
                { ...e, notes: { ...e.notes, [p]: event.target.value } },
                true,
              )
            }
          />
        </label>
      )}
      {!e.stampedBy && v.state === "pending" && (
        <button className="primary" onClick={() => act("reveal")}>
          Mở đáp án để đối chiếu ({name})
        </button>
      )}
      {v.answer && (
        <section>
          <h3>Đáp án chuẩn tại hiện trường</h3>
          {v.answer.map(([k, value]) => (
            <p key={k}>
              <b>• {k}</b> · {value}
            </p>
          ))}
        </section>
      )}
      {v.state === "reviewing" &&
        !e.stampedBy &&
        (confirming ? (
          <section role="alert">
            <p>
              {rescue
                ? "Ô này sẽ khóa các đường " +
                  buildBingoLines(board)
                    .filter((l) => l.ids.includes(id))
                    .map((l) => l.label)
                    .join(", ")
                : partner + " còn một lượt cứu ô."}
            </p>
            <button className="danger" onClick={() => act("fail")}>
              Xác nhận không hoàn thành
            </button>
            <button onClick={() => ask(false)}>Hủy</button>
          </section>
        ) : (
          <>
            <button className="primary" onClick={() => act("pass")}>
              Đúng rồi · Đóng ấn ({name})
            </button>
            <button className="danger" onClick={() => ask(true)}>
              ✕ Chưa đúng · Không đóng ấn
            </button>
          </>
        ))}
      {v.decode && (
        <>
          <h3>Giải mã câu chuyện</h3>
          <p>{v.decode}</p>
        </>
      )}
      {v.state === "failed" && !locked(e) && !e.stampedBy && (
        <>
          <h3>Chờ {partner}</h3>
          {canSwitch && (
            <button className="primary" onClick={() => update({ active: q })}>
              Chuyển cho {partner} cứu ô
            </button>
          )}
        </>
      )}
      {(locked(e) || e.stampedBy) && (
        <button className="primary" onClick={() => update({ open: next })}>
          {next ? "Trạm kế tiếp →" : "Về bảng Bingo"}
        </button>
      )}
    </dialog>
  );
}
export function App() {
  const [t, set] = useReducer((_: Trip | null, v: Trip) => v, null);
  const [error, fail] = useState(false);
  const pending = useRef<Trip | null>(null);
  const busy = useRef(false);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    load()
      .then(set)
      .catch(() => fail(true));
  }, []);
  function commit(value: Trip, draft = false) {
    if (busy.current) return;
    busy.current = !draft;
    if (draft) set(value);
    queue.current = queue.current.then(async () => {
      try {
        await save(value);
        pending.current = null;
        if (!draft) set(value);
        fail(false);
      } catch {
        pending.current = value;
        fail(true);
      } finally {
        if (!draft) busy.current = false;
      }
    });
  }
  return (
    <main>
      <Header />
      {error ? (
        <section role="alert">
          <h2>Chưa thể lưu hoặc mở sổ</h2>
          <p>
            Bản đã lưu được giữ nguyên. Hãy kiểm tra quyền lưu dữ liệu của trình
            duyệt.
          </p>
          <button
            onClick={() => {
              if (pending.current) commit(pending.current);
              else
                load()
                  .then((v) => {
                    set(v);
                    fail(false);
                  })
                  .catch(() => fail(true));
            }}
          >
            Thử lại
          </button>
          {!t && (
            <button
              onClick={() => {
                if (confirm("Thay thế dữ liệu cũ bằng chuyến mới?"))
                  commit(fresh());
              }}
            >
              Tạo chuyến mới
            </button>
          )}
        </section>
      ) : t ? (
        <Context.Provider
          value={{
            t,
            update: (patch, draft) => commit({ ...t, ...patch }, draft),
          }}
        >
          {t.screen === "setup" ? <Setup /> : <Book />}
        </Context.Provider>
      ) : (
        <p>Đang mở sổ…</p>
      )}
    </main>
  );
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
