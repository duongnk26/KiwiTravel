import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/source-serif-4";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "../style.css";
import "./preview.css";
import { examples, players, stations, type Pin } from "./samples";

function albumRows(pins: Pin[]) {
  const rows: Pin[][] = [];
  let single: Pin[] | undefined;
  for (const [id] of stations.entries()) {
    const group = pins
      .filter((p) => p.station === id)
      .sort((a, b) => a.slot - b.slot);
    if (group.length === 2) rows.push(group);
    else if (group.length) {
      if (single) {
        single.push(group[0]);
        single = undefined;
      } else {
        single = group;
        rows.push(single);
      }
    }
  }
  return rows;
}

function Preview() {
  const [pins, setPins] = useState(examples["Tổng hợp"]);
  const [station, select] = useState(1);
  const [album, setAlbum] = useState(false);
  const [message, report] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const urls = useRef(new Set<string>());
  useEffect(() => {
    const active = urls.current;
    return () => active.forEach((url) => URL.revokeObjectURL(url));
  }, []);
  useEffect(() => {
    for (const url of urls.current)
      if (!pins.some((p) => p.src === url)) {
        URL.revokeObjectURL(url);
        urls.current.delete(url);
      }
  }, [pins]);
  function open(all: boolean) {
    report("");
    setAlbum(all);
    dialog.current?.showModal();
    if (dialog.current) dialog.current.scrollTop = 0;
  }
  const visible = album ? pins : pins.filter((p) => p.station === station);
  function retry(target?: Pin) {
    setPins(
      pins.map((p) =>
        p.status === "error" && (!target || p === target)
          ? { ...p, status: undefined }
          : p,
      ),
    );
    report("Đã làm mới ảnh mẫu.");
  }
  return (
    <main className="journal">
      <header className="header-men-lam seal-frame-subtle">
        <strong>Bản mẫu · Minh</strong>
        <h1 className="hue-serif">Nhật ký ảnh Kinh Kỳ</h1>
        <p>Ảnh chỉ ở trang này. Đổi mẫu hoặc tải lại trang sẽ đặt lại album.</p>
        <label>
          Mẫu hiển thị
          <select
            onChange={(e) => {
              setPins(examples[e.target.value]);
              select(1);
            }}
          >
            {Object.keys(examples).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </header>
      <section className="seal-frame-subtle">
        <h2 className="hue-serif">Hồi ký</h2>
        <button className="primary" onClick={() => open(true)}>
          Ảnh kỷ niệm
        </button>
      </section>
      <section className="seal-frame-subtle">
        <label>
          Trạm đang xem
          <select
            value={station}
            onChange={(e) => select(Number(e.target.value))}
          >
            {stations.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button onClick={() => open(false)}>Xem và ghim ảnh</button>
      </section>
      <dialog ref={dialog} aria-labelledby="photo-title">
        <div className="heading">
          <h2 id="photo-title" className="hue-serif">
            {album ? "Ảnh kỷ niệm" : stations[station]}
          </h2>
          <button onClick={() => dialog.current?.close()}>Đóng</button>
        </div>
        {!album && !visible.some((p) => p.slot === 0) && (
          <>
            <button className="primary" onClick={() => picker.current?.click()}>
              Chọn ảnh để ghim
            </button>
            <input
              hidden
              ref={picker}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) {
                  const src = URL.createObjectURL(file);
                  urls.current.add(src);
                  setPins([
                    ...pins,
                    { station, slot: 0, src, status: "pending" },
                  ]);
                  report("");
                }
              }}
            />
          </>
        )}
        <p>Bản mẫu · Ấn trên ảnh chỉ người ghim, không tính vào Bingo.</p>
        {!visible.length && <p className="empty">Chưa có ảnh ghim.</p>}
        {albumRows(visible).map((row) => (
          <div className="photo-row" key={row[0].station}>
            {row.map((pin) => {
              const player = players[pin.slot];
              const pending = pin.status === "pending";
              return (
                <figure
                  key={pin.station + "-" + pin.slot}
                  className="seal-frame-subtle"
                >
                  <div className="frame">
                    {pin.status === "error" ? (
                      <button onClick={() => retry(pin)}>
                        Lỗi tải ảnh · Thử lại
                      </button>
                    ) : (
                      <img
                        src={pin.src}
                        alt={stations[pin.station]}
                        onError={() => {
                          if (pending) {
                            setPins((current) =>
                              current.filter((p) => p !== pin),
                            );
                            report(
                              "Không đọc được ảnh. Vui lòng chọn ảnh khác.",
                            );
                          }
                        }}
                      />
                    )}
                    <span aria-hidden="true" className={player.seal}>
                      {player.name[0]}
                    </span>
                  </div>
                  <figcaption>
                    <h3 className="hue-serif">{stations[pin.station]}</h3>
                    <strong>{player.name}</strong>
                    {pending && " · Chờ gửi"}
                  </figcaption>
                  {!pin.slot && (
                    <button
                      className="remove"
                      onClick={() => {
                        if (
                          confirm(
                            pending
                              ? "Bỏ ảnh đang chờ trên máy này?"
                              : "Xóa ảnh khỏi album mẫu?",
                          )
                        ) {
                          setPins(pins.filter((p) => p !== pin));
                          report(pending ? "Đã bỏ ảnh chờ." : "Đã xóa ảnh.");
                        }
                      }}
                    >
                      {pending ? "Bỏ ảnh chờ" : "Xóa ảnh"}
                    </button>
                  )}
                </figure>
              );
            })}
          </div>
        ))}
        <p role="status">{message}</p>
        <button onClick={() => retry()}>Làm mới</button>
      </dialog>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Preview />);
