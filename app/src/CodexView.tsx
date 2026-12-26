import { useState } from "react";
import { boards, type Trip } from "./storage";
import { normalize, opened, stations } from "./codex";
import { stationAudio } from "./narrations";
import { resolved } from "../../shared/game";
import { planFor } from "../../shared/routes";
import book from "../../data/hue-codex.json";
import data from "../../data/hue-stations.json";

const box =
  "block w-full rounded-[6px] border-2 border-(--vien) bg-(--the) text-left p-3 space-y-1.5";
const title = "block hue-serif text-lg font-semibold";
const muted = "block text-xs text-(--muc-phu)";
const link = "block font-bold text-(--lam) min-h-11 content-center";
function Choices({
  items,
  value,
  change,
}: {
  items: string[];
  value: string;
  change: (s: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((label) => (
        <button
          type="button"
          key={label}
          aria-pressed={value === label}
          onClick={() => change(label)}
          className={
            "min-h-11 flex-auto rounded-[6px] border-2 px-2 text-xs font-bold " +
            (value === label
              ? "bg-(--lam) border-(--lam) text-white"
              : "bg-(--the) border-(--vien)")
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}
function Meter({ count, total }: { count: number; total: number }) {
  return (
    <span className="block h-1.5 bg-(--vien) rounded-[6px]">
      <span
        className="progress-fill block h-full bg-(--lam) rounded-[6px]"
        style={{ width: (100 * count) / total + "%" }}
      />
    </span>
  );
}
const groups = book.groups;
export function CodexView({
  trip,
  onOpenStation,
  onOpenSite,
  onExplore,
}: {
  trip: Trip;
  onOpenStation: (id: string) => void;
  onOpenSite: (id: string) => void;
  onExplore: () => void;
}) {
  const { entries, profiles } = trip;
  const all = opened(entries);
  const [tab, setTab] = useState(all.length ? "Giải mã" : "Di tích");
  const [group, setGroup] = useState("Tất cả");
  const [word, search] = useState("");
  const terms = groups
    .flatMap((g) =>
      book.terms
        .filter(
          (t) => t.group === g.id && (group === "Tất cả" || group === g.label),
        )
        .map((t) => {
          const ready = t.unlockAfter.every((id) => resolved(entries[id]));
          const description = ready ? t.description : t.safeDescription;
          return { ...t, ready, label: g.label, visible: description };
        }),
    )
    .filter((t) =>
      normalize(t.term + " " + t.visible).includes(normalize(word)),
    );
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("");
  const [status, setStatus] = useState("Tất cả");
  const [audio, setAudio] = useState(false);
  const key = normalize(query);
  const matches = all.filter(
    (i) =>
      (!area || area === i.area) &&
      (!audio || stationAudio.has(i.id)) &&
      (status === "Tất cả" ||
        (status === "Đã đóng ấn") === !!entries[i.id].stampedBy) &&
      (!key || normalize([i.title, i.name, i.decode].join(" ")).includes(key)),
  );
  return (
    <section className="space-y-3 text-sm text-(--muc) wrap-anywhere">
      <h2 className="hue-serif text-xl font-semibold">Sổ tay Cố đô</h2>
      <Choices
        items={["Giải mã", "Di tích", "Từ điển"]}
        value={tab}
        change={setTab}
      />
      {tab === "Giải mã" && (
        <>
          <h3 className="font-bold">
            Đã mở {all.length}/{stations.length} giải mã
          </h3>
          <Meter count={all.length} total={stations.length} />
          {!all.length ? (
            <div className={box}>
              Đóng ấn hoặc kết thúc cả hai lượt tại một trạm để đọc lại câu
              chuyện.
              <button className={link} onClick={onExplore}>
                Bắt đầu khám phá →
              </button>
            </div>
          ) : (
            <>
              <input
                className={box + " text-base"}
                type="search"
                aria-label="Tìm giải mã"
                placeholder="Tìm tên trạm, câu chuyện…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select
                aria-label="Khu vực"
                className={box + " min-h-11"}
                value={area}
                onChange={(e) => setArea(e.target.value)}
              >
                <option value="">Tất cả khu vực</option>
                {boards.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <Choices
                items={["Tất cả", "Đã đóng ấn", "Ô khóa"]}
                value={status}
                change={setStatus}
              />
              {stationAudio.size > 0 && (
                <label className="flex gap-2 items-center min-h-11 font-semibold">
                  <input
                    type="checkbox"
                    checked={audio}
                    onChange={(e) => setAudio(e.target.checked)}
                  />
                  Có audio
                </label>
              )}
              {!matches.length && (
                <div role="status">
                  Không tìm thấy giải mã phù hợp.
                  <button
                    className={link}
                    onClick={() => {
                      setArea("");
                      setAudio(false);
                      setStatus("Tất cả");
                      setQuery("");
                    }}
                  >
                    Xóa bộ lọc
                  </button>
                </div>
              )}
              {matches.map((i) => {
                const p = entries[i.id].stampedBy;
                return (
                  <button
                    key={i.id}
                    className={box}
                    onClick={() => onOpenStation(i.id)}
                  >
                    <span className={muted}>
                      {stationAudio.has(i.id) && (
                        <svg
                          className="float-right"
                          role="img"
                          aria-label="Có audio"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M3 9h4l6-5v16l-6-5H3z" />
                          <path
                            d="M16 8q4 4 0 8M19 5q7 7 0 14"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                        </svg>
                      )}
                      {i.name}
                    </span>
                    <span className={title}>{i.title}</span>
                    <span className="line-clamp-3">{i.decode}</span>
                    <span
                      className="block text-xs font-bold"
                      style={{
                        color: p
                          ? "var(--" + (p === "p1" ? "do-son" : "lam") + ")"
                          : "var(--muc-phu)",
                      }}
                    >
                      {p
                        ? (p === "p1" ? "● " : "■ ") +
                          profiles[p].name +
                          " đã đóng ấn"
                        : "✕ Ô khóa"}
                    </span>
                  </button>
                );
              })}
            </>
          )}
        </>
      )}
      {tab === "Di tích" &&
        book.sites.map((s) => {
          const b = data.historicalSites.find((b) => b.id === s.siteId)!;
          const n = b.items.filter((i) => entries[i.id].stampedBy).length;
          return (
            <button key={b.id} className={box} onClick={() => onOpenSite(b.id)}>
              <span className={title}>{b.name}</span>
              <span className={muted}>
                {s.period} · {s.context}
              </span>
              <span className="block font-bold text-xs">
                {n}/{b.items.length} ấn
              </span>
              <Meter count={n} total={b.items.length} />
              <span className="block">
                {n
                  ? s.trait
                  : "Đóng ấn đầu tiên tại đây để mở phần giới thiệu."}
              </span>
              <span className={muted}>{planFor(b)?.note}</span>
              <span className={link}>Xem lộ trình →</span>
            </button>
          );
        })}
      {tab === "Từ điển" && (
        <>
          <input
            type="search"
            className={box + " text-base"}
            placeholder="Tìm thuật ngữ…"
            aria-label="Tìm thuật ngữ"
            value={word}
            onChange={(e) => search(e.target.value)}
          />
          <Choices
            items={["Tất cả", ...groups.map((g) => g.label)]}
            value={group}
            change={setGroup}
          />
          <p role="status">
            {terms.length
              ? terms.length + " mục từ"
              : "Không tìm thấy mục từ. Thử từ khác hoặc chọn Tất cả."}
          </p>
          {terms.map((t) => {
            const ready = t.ready;
            return (
              <article className={box} key={t.term}>
                <p className={muted}>{t.label}</p>
                <details className="word">
                  <summary
                    className={
                      title + " cursor-pointer min-h-11 content-center"
                    }
                  >
                    {t.term}{" "}
                    <span aria-hidden="true" className="text-(--lam)">
                      ⌄
                    </span>
                  </summary>
                  <p>{t.visible}</p>
                  {!ready && (
                    <p className={muted}>
                      Đọc đầy đủ sau khi kết thúc các trạm còn lại ·{" "}
                      {t.unlockAfter
                        .filter((id) => !resolved(entries[id]))
                        .map((id) => stations.find((i) => i.id === id)!.title)
                        .join(", ")}
                    </p>
                  )}
                </details>
                <div className="flex flex-wrap gap-1">
                  {t.stations.map((id) => (
                    <button
                      key={id}
                      className={
                        link + " bg-(--lam-nhat) rounded-[6px] px-2 text-xs"
                      }
                      onClick={() => onOpenStation(id)}
                    >
                      {stations.find((i) => i.id === id)!.title} ›
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </>
      )}
    </section>
  );
}
