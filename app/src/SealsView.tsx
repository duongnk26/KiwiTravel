import { useDownloadFeedback } from "./useDownloadFeedback";
import { useEffect, useState, useRef } from "react";
import { boards, type Trip } from "./storage";
import { portraits } from "./portraits";
import { getBoardStats, players } from "../../shared/game";
import { rescues, type Diploma } from "../../shared/seals";
const card = "rounded-[6px] bg-(--the) border-2 border-(--vien) p-3 space-y-2";
function Meter({
  label,
  value,
  target,
}: {
  label: string;
  value: number;
  target: number;
}) {
  return (
    <span className="block text-xs font-medium">
      <span className="flex justify-between gap-2">
        <span>{label}</span>
        <strong className="tabular-nums">
          {value}/{target}
        </strong>
      </span>
      <span className="block h-1 mt-1 bg-(--vien)">
        <span
          className="progress-fill block h-full bg-(--lam)"
          style={{ width: Math.min(100, (value / target) * 100) + "%" }}
        />
      </span>
    </span>
  );
}
function Progress({ a }: { a: Diploma }) {
  return (
    <span className="block space-y-1">
      {a.lines.map((l, i) => (
        <span className="block" key={l.label}>
          {i > 0 && <span className="text-xs">{a.any ? "hoặc" : "và"}</span>}
          <Meter {...l} />
        </span>
      ))}
      {a.details && (
        <span className="block text-xs text-(--muc-phu)">{a.details}</span>
      )}
    </span>
  );
}
export function SealsView({
  t,
  awards,
  confirmed,
  go,
}: {
  t: Trip;
  awards: Diploma[];
  confirmed: string[];
  go: (site: string) => void;
}) {
  const stats = boards.map((b) => ({ b, ...getBoardStats(b, t.entries) }));
  const history = stats.slice(0, 8);
  return (
    <div className="space-y-3 text-sm wrap-anywhere text-(--muc)">
      <section className="seal-frame-subtle text-center p-3 space-y-3">
        <h2 className="hue-serif text-xl font-bold">Ấn triện song hành</h2>
        <div className="grid grid-cols-2 divide-x">
          {players.map((p) => {
            const name = t.profiles[p].name;
            return (
              <div key={p} className="px-1">
                <div className="flex justify-center items-center gap-1">
                  <span
                    className="w-11"
                    dangerouslySetInnerHTML={{
                      __html: portraits.find(
                        (x) => x.id === t.profiles[p].char,
                      )!.svg,
                    }}
                  />
                  <span
                    className={
                      "border-[3px] font-bold w-9 h-9 grid place-items-center " +
                      (p === "p1"
                        ? "text-(--do-son) rounded-full -rotate-9"
                        : "text-(--lam) rotate-7")
                    }
                  >
                    {name.trim()[0]}
                  </span>
                </div>
                <strong>{name}</strong>
                <p className="text-xs">
                  {
                    Object.values(t.entries).filter((x) => x.stampedBy === p)
                      .length
                  }{" "}
                  ấn · {rescues(t.entries, p)} lần cứu ô
                </p>
              </div>
            );
          })}
        </div>
        <p className="text-xs font-bold">
          {stats.reduce((n, x) => n + x.failed, 0)} ô khóa chung ·{" "}
          {stats.reduce((n, x) => n + x.won.length, 0)} đường Bingo
        </p>
      </section>
      <section className={card}>
        <details>
          <summary className="cursor-pointer text-(--lam)">
            <Meter
              label="8 khu di tích"
              value={history.reduce((s, x) => s + x.done, 0)}
              target={70}
            />
          </summary>
          {history.map(({ b, done }) => (
            <button
              className="w-full text-left min-h-11"
              key={b.id}
              onClick={() => go(b.id)}
            >
              <Meter
                label={b.shortName + " →"}
                value={done}
                target={b.items.length}
              />
            </button>
          ))}
        </details>
        {stats.slice(8).map(({ b, done }) => (
          <Meter
            key={b.id}
            label={b.shortName}
            value={done}
            target={b.items.length}
          />
        ))}
      </section>
      <h2 className="hue-serif text-xl font-bold">
        Sắc phong · {awards.filter((a) => a.unlocked).length}/{awards.length}
      </h2>
      <p className="text-xs">
        Danh hiệu được tính lại theo mốc mới cho mọi chuyến. Các ấn đã đóng vẫn
        được giữ nguyên.
      </p>
      {awards.map((a, i) => (
        <div key={a.id}>
          {awards[i - 1]?.rank !== a.rank && (
            <h3 className="mb-2 text-(--lam) font-bold">{a.rank}</h3>
          )}
          <button
            className={card + " w-full text-left"}
            style={{
              border:
                "2px solid var(" + (a.unlocked ? "--lam" : "--vien") + ")",
            }}
            data-open-diploma={a.id}
          >
            <strong className="hue-serif text-base">{a.title}</strong>
            {a.unlocked ? (
              <span className="block text-(--do-son) font-bold text-xs">
                {confirmed.includes(a.id) ? "Đã đạt ✓" : "Chờ đồng bộ"}
              </span>
            ) : (
              <Progress a={a} />
            )}
          </button>
        </div>
      ))}
    </div>
  );
}
export function Certificate({
  celebrate,
  a,
  names,
  ready,
  readOnly,
}: {
  a: Diploma;
  names: string[];
  celebrate: boolean;
  ready: boolean;
  readOnly: boolean;
}) {
  const [sent, feedback] = useDownloadFeedback();
  const [busy, setBusy] = useState(false),
    [error, fail] = useState(false);
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(
      '[data-open-diploma="' + a.id + '"]',
    );
    document.getElementById("btnCloseDiploma")?.focus();
    return () => el?.focus();
  }, [a.id]);
  async function save() {
    setBusy(true);
    feedback(false);
    fail(false);
    try {
      await document.fonts.ready;
      const c = document.createElement("canvas");
      c.width = c.height = 1080;
      const g = c.getContext("2d")!;
      g.fillStyle = "#F3F6F7";
      g.fillRect(0, 0, 1080, 1080);
      g.strokeStyle = "#2B5C94";
      g.lineWidth = 8;
      g.strokeRect(32, 32, 1016, 1016);
      g.lineWidth = 3;
      g.strokeRect(50, 50, 980, 980);
      g.textAlign = "center";
      function label(text: string, y: number, size: number, color = "#14283A") {
        g.fillStyle = color;
        g.font =
          "700 " +
          size +
          'px "' +
          (size >= 60 ? "Source Serif 4 Variable" : "Be Vietnam Pro") +
          '"';
        g.fillText(text, 540, y, 890);
      }
      label("Sổ Ấn Kinh Kỳ", 165, 44, "#2B5C94");
      label("Sắc phong · " + a.rank, 250, 32);
      const words = a.title.split(" ");
      const split =
        a.title.length > 23 ? Math.ceil(words.length / 2) : words.length;
      label(words.slice(0, split).join(" "), 420, 72);
      label(words.slice(split).join(" "), 505, 72);
      label(names[0], 635, 48);
      label("&", 695, 36);
      label(names[1], 760, 48);
      g.strokeStyle = "#B8332B";
      g.lineWidth = 7;
      g.strokeRect(466, 824, 148, 148);
      label("ĐẠT", 912, 42, "#B8332B");
      const link = document.createElement("a");
      link.href = c.toDataURL();
      link.download = "sac-phong-" + a.id + ".png";
      link.click();
      feedback(true);
    } catch {
      fail(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      id="diplomaCard"
      className="relative w-full max-w-[336px] seal-frame-subtle p-5 text-center space-y-3 max-h-full overflow-auto wrap-anywhere"
    >
      <p>{a.rank}</p>
      <h3 className="hue-serif text-xl font-bold">{a.title}</h3>
      <Progress a={a} />
      {a.unlocked &&
        (ready ? (
          <>
            <strong className="block">{names.join(" & ")}</strong>
            <span
              className={
                "inline-block border-[3px] p-2 text-(--do-son) font-bold -rotate-6 " +
                (celebrate ? "award-press" : "")
              }
            >
              ĐẠT
            </span>
            {!readOnly && (
              <button
                disabled={busy}
                className="block w-full bg-(--lam) text-white rounded-[6px] min-h-11"
                onClick={save}
              >
                {busy
                  ? "Đang tạo ảnh…"
                  : sent
                    ? "✓ Đã yêu cầu tải ảnh"
                    : "Lưu ảnh Sắc phong"}
              </button>
            )}
          </>
        ) : (
          <p>Chờ đồng bộ</p>
        ))}
      {error && <p role="alert">Chưa lưu được ảnh. Hãy thử lại.</p>}
      <button id="btnCloseDiploma" className="w-full min-h-11 font-bold">
        Đóng sắc phong
      </button>
    </div>
  );
}
export function Celebration({
  ids,
  awards,
  paused,
  show,
}: {
  ids: string[];
  awards: Diploma[];
  paused: boolean;
  show: (id: string) => void;
}) {
  const seen = useRef(new Set(ids));
  const [queue, set] = useState<string[]>([]),
    [focus, hold] = useState(false);
  useEffect(() => {
    const fresh = ids.filter((x) => !seen.current.has(x));
    if (fresh.length) {
      fresh.forEach((x) => seen.current.add(x));
      set((q) => q.concat(fresh));
    }
  }, [ids]);
  const current = queue[0],
    a = awards.find((x) => x.id === current);
  const valid = ids.includes(current);
  useEffect(() => {
    if (!current || paused || focus) return;
    const timer = setTimeout(() => set((q) => q.slice(1)), valid ? 6000 : 0);
    return () => clearTimeout(timer);
  }, [current, paused, focus, valid]);
  if (!a || paused || !ids.includes(current)) return null;
  return (
    <div
      role="status"
      key={current}
      data-celebration
      className="absolute z-50 bottom-16 left-3 right-3 p-3 text-sm bg-(--muc) text-white rounded-[6px]"
    >
      <button
        type="button"
        aria-label="Đóng thông báo Sắc phong"
        className="float-right size-11"
        onFocus={() => hold(true)}
        onBlur={() => hold(false)}
        onClick={() => {
          hold(false);
          set((q) => q.slice(1));
        }}
      >
        ✕
      </button>
      Mở khóa Sắc phong · {a.title}
      <button
        className="block font-bold min-h-11 underline"
        onFocus={() => hold(true)}
        onBlur={() => hold(false)}
        onClick={() => {
          hold(false);
          show(current);
          set((q) => q.slice(1));
        }}
      >
        Xem Sắc phong
      </button>
    </div>
  );
}
