import { useEffect, useRef, useState } from "react";
import {
  getBoardStats,
  locked,
  other,
  applyGameAction,
  buildBingoLines,
  getStationView,
  type Action,
} from "../../shared/game";
import { board, canSwitch } from "./storage";
import { useTrip, number } from "./session";
export function Station({ id }: { id: string }) {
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
