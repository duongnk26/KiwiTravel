import { useDownloadFeedback } from "./useDownloadFeedback";
import { useState, useRef } from "react";
import { type Trip } from "./storage";
import { recap } from "./recap";
import { type Album, type AlbumLaunch, loader, Tile } from "./Photos";
import { dayLabel } from "./photoDay";
import { artwork, type Art } from "./postcardArt";
import { savePostcard } from "./postcard";

const card = "space-y-2 bg-(--the) rounded-[6px] border-2 border-(--vien) p-3";
const heading = "hue-serif text-lg font-bold";
const link = "min-h-11 text-(--lam) font-bold";
const chip = link + " bg-(--lam-nhat) px-2 rounded-[6px] text-xs";
export function RecapView({
  trip: t,
  album,
  launch,
  navigate,
  toast,
  photosOpen,
}: {
  trip: Trip;
  album?: Album;
  launch: (opts: AlbumLaunch) => void;
  navigate: (p: Partial<Trip>) => void;
  toast: (msg: string) => void;
  photosOpen: boolean;
}) {
  const [schedule] = useState(loader);
  const [expanded, expand] = useState(false);
  const [art, choose] = useState<Art>("Ngọ Môn");
  const preview = useRef<HTMLDivElement>(null);
  const [sent, feedback] = useDownloadFeedback();
  const [busy, setBusy] = useState(false);
  const r = recap(t, album ? [...album.pins, ...album.pending] : []);
  const a = t.profiles.p1.name,
    b = t.profiles.p2.name;
  const rank = r.earned.length + "/" + r.awards.length;
  const stampCount = Object.keys(t.entries).length;
  async function save() {
    setBusy(true);
    feedback(false);
    try {
      await savePostcard(
        t,
        preview.current!.querySelector("svg")!,
        r.earned.at(-1)?.title,
      );
      feedback(true);
    } catch {
      toast("Không lưu được bưu thiếp. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-4 text-sm text-(--muc) wrap-anywhere">
      <section className="seal-frame-subtle p-3 text-center space-y-3">
        <p className="text-xs font-bold text-(--lam)">
          Hồi ký Cố đô · 4 ngày 3 đêm
        </p>
        <h2 className="hue-serif text-xl font-semibold">
          {a} &amp; {b} ở Huế
        </h2>
        <div className="grid grid-cols-3 divide-x divide-(--vien) border-y-2 border-(--vien) py-2 text-xs">
          {[
            [r.done + "/" + stampCount, "Dấu ấn"],
            [r.totalBingos, "Bingo"],
            album ? [album.pins.length, "Ảnh ghim"] : [rank, "Sắc phong"],
          ].map(([v, l]) => (
            <div key={l}>
              <strong className="block tabular-nums text-lg text-(--lam)">
                {v}
              </strong>
              {l}
            </div>
          ))}
        </div>
        <button className={link} onClick={() => navigate({ screen: "seals" })}>
          {rank} Sắc phong →
        </button>{" "}
        · {r.one + r.two} lần cứu ô
        {album && (
          <button id="btnAlbum" className={chip + " w-full"}>
            Ảnh kỷ niệm · {album.pins.length} ảnh
            {album.pending.length > 0 &&
              " · " + album.pending.length + " chờ gửi"}
          </button>
        )}
      </section>
      {r.totalBingos > 0 && (
        <section className="space-y-2">
          <h3 className={heading}>Dấu ấn hành trình</h3>
          <div className="flex flex-wrap gap-2">
            {r.stats
              .filter((s) => s.won.length)
              .map(({ b, won }) => (
                <button
                  key={b.id}
                  className={chip}
                  onClick={() =>
                    navigate({
                      screen: "board",
                      mode: "bingo",
                      ...(["architecture", "cuisine", "lifestyle"].includes(
                        b.id,
                      )
                        ? { section: b.id as Trip["section"] }
                        : { section: "history", site: b.id }),
                    })
                  }
                >
                  {b.shortName} · {won.length} Bingo
                </button>
              ))}
          </div>
        </section>
      )}
      {r.timeline.length > 0 && (
        <section className="space-y-2">
          <h3 className={heading}>Hành trình của hai đứa</h3>
          {r.timeline.map(({ day, count, places, pics }) => {
            const waiting = pics.filter((p) => "jpeg" in p).length;
            return (
              <article key={dayLabel(day)} className={card}>
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <h4 className="font-bold text-(--lam)">
                    {dayLabel(day)}
                    {day &&
                      t.startDate &&
                      " · " +
                        new Date(
                          Date.parse(t.startDate) + (day - 1) * 86400000,
                        ).toLocaleDateString("vi-VN", {
                          timeZone: "Asia/Ho_Chi_Minh",
                        })}
                  </h4>
                  <strong>{count} dấu ấn</strong>
                </div>
                {places.length > 0 && <p>{places.join(" · ")}</p>}
                {album && pics.length > 0 && (
                  <>
                    {!photosOpen && (
                      <div className="grid grid-cols-3 gap-1.5">
                        {pics.slice(0, 3).map((pin, i) => (
                          <Tile
                            key={pin.id}
                            pin={pin}
                            album={album}
                            schedule={schedule}
                            compact={i === 2 ? pics.length - 3 : 0}
                            open={() =>
                              launch({ day, journal: true, photoId: pin.id })
                            }
                          />
                        ))}
                      </div>
                    )}
                    <button
                      className={link}
                      onClick={() => launch({ day, journal: true })}
                    >
                      Xem sổ ảnh · {pics.length - waiting} ảnh
                      {waiting > 0 && " · " + waiting + " chờ gửi"} →
                    </button>
                  </>
                )}
              </article>
            );
          })}
          {r.timeline.some((d) => d.day && d.count) && (
            <p className="text-xs text-(--muc-phu)">
              Ngày đóng ấn tính theo giờ hệ thống ghi nhận. Nếu chơi ngoại
              tuyến, ngày này có thể muộn hơn ngày tham quan.
            </p>
          )}
        </section>
      )}
      {(r.one + r.two > 0 || r.favorite || r.contrast) && (
        <section className={card}>
          <h3 className={heading}>Chuyện của hai người</h3>
          {r.one > 0 && (
            <p>
              {a} cứu {b} {r.one} lần.
            </p>
          )}
          {r.two > 0 && (
            <p>
              {b} cứu {a} {r.two} lần.
            </p>
          )}
          {r.favorite && <p>Cả hai cùng chấm 5 sao cho {r.favorite.title}.</p>}
          {r.contrast && (
            <p>
              Khác khẩu vị nhất ở món {r.contrast.title}, lệch {r.contrast.diff}{" "}
              sao.
            </p>
          )}
        </section>
      )}
      <section className={card}>
        <h3 className={heading}>Vị Huế được chấm cao</h3>
        {!r.food.length && (
          <button className={link} data-open-section="cuisine">
            <span>Chưa chấm sao món Huế nào</span> · Mở Ẩm thực →
          </button>
        )}
        {r.food.slice(0, expanded ? undefined : 3).map((i) => (
          <button
            className="block w-full text-left min-h-11 border-t border-(--vien) pt-2"
            key={i.id}
            data-open-item={i.id}
          >
            <strong className="float-right text-(--lam)">
              {i.avg.toFixed(1)}★
            </strong>
            <strong>{i.title}</strong>
            <span className="block text-xs text-(--muc-phu)">
              {a} {i.a ? i.a + "★" : "Chưa chấm"} · {b}{" "}
              {i.b ? i.b + "★" : "Chưa chấm"}
            </span>
          </button>
        ))}
        {r.food.length > 3 && (
          <button
            className={link}
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            {expanded ? "Thu gọn" : "Xem tất cả (" + r.food.length + " món)"}
          </button>
        )}
      </section>
      {r.notes.length > 0 && (
        <section className={card}>
          <h3 className={heading}>
            Ghi chú riêng của {t.profiles[t.active].name}
          </h3>
          {r.notes.map((i) => (
            <button
              key={i.id}
              className="block text-left min-h-11 whitespace-pre-wrap"
              data-open-item={i.id}
            >
              <strong className="block text-(--lam)">
                {i.board.shortName} · {i.title}
              </strong>
              {t.entries[i.id].notes[t.active]}
            </button>
          ))}
        </section>
      )}
      <section className={card}>
        <h3 className={heading}>Bưu thiếp kỷ niệm</h3>
        <div className="flex flex-wrap gap-1">
          {(Object.keys(artwork) as Art[]).map((k) => (
            <button
              className={
                chip +
                " flex-auto aria-pressed:bg-(--lam) aria-pressed:text-white"
              }
              key={k}
              aria-pressed={art === k}
              onClick={() => {
                feedback(false);
                choose(k);
                if (
                  k !== art &&
                  !window.matchMedia?.("(prefers-reduced-motion: reduce)")
                    .matches
                )
                  preview.current?.animate?.(
                    [{ opacity: 0.3 }, { opacity: 1 }],
                    180,
                  );
              }}
            >
              {k}
            </button>
          ))}
        </div>
        <div
          ref={preview}
          className="bg-(--lam-nhat) [&_svg]:w-full [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: artwork[art] }}
        />
        <button
          className="w-full min-h-11 bg-(--lam) text-white rounded-[6px] font-bold"
          id="btnSavePostcard"
          disabled={busy}
          onClick={save}
        >
          {busy
            ? "Đang tạo ảnh…"
            : sent
              ? "✓ Đã yêu cầu tải ảnh"
              : "Lưu bưu thiếp Hồi ký"}
        </button>
      </section>
    </div>
  );
}
