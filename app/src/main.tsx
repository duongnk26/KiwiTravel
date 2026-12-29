import { createRoot } from "react-dom/client";
import { useRef, useState, useReducer, useEffect } from "react";
import { fresh, load, save, type Trip } from "./storage";
import { Context } from "./session";
import { Pair, hasOnlineSession } from "./Pair";
import "@fontsource-variable/source-serif-4";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "./style.css";

export function App() {
  const [t, set] = useReducer((_: Trip | null, v: Trip) => v, null);
  const [error, fail] = useState(false);
  const [trialUnavailable, markUnavailable] = useState(false);
  const pending = useRef<Trip | null>(null);
  const busy = useRef(false);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    load()
      .then(set)
      .catch(() => {
        // A stale trial must never prevent restoring a separate paired trip.
        if (hasOnlineSession()) {
          markUnavailable(true);
          set(fresh());
        } else fail(true);
      });
  }, []);
  function commit(value: Trip, draft = false) {
    if (trialUnavailable || busy.current) return;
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
          <Pair trialUnavailable={trialUnavailable} />
        </Context.Provider>
      ) : (
        <p>Đang mở sổ…</p>
      )}
    </main>
  );
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);

if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js").catch(() => {
    console.warn("Chưa lưu được tài nguyên ngoại tuyến.");
  });
