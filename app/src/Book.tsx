import { getBoardStats, locked, other, players } from "../../shared/game";
import { board, canSwitch, fresh } from "./storage";
import { useTrip, number } from "./session";
import { Portrait, Seal } from "./components";
import { Station } from "./Station";
export function Book() {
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
        <h2>{board.name}</h2>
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
