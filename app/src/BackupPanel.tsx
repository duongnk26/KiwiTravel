import { useState } from "react";
import { makeBackup, readBackup, type Backup } from "./backup";
import { downloadJson, type Journal } from "./offline";

export function BackupPanel({
  saved,
  view,
  restore,
}: {
  saved?: Journal;
  view: (b: Backup) => void;
  restore: (b: Backup) => Promise<void>;
}) {
  const [file, set] = useState<Backup>();
  const [problem, warn] = useState("");
  const [busy, block] = useState(false);
  return (
    <details>
      <summary className="font-bold cursor-pointer">
        Sao lưu và phục hồi
      </summary>
      <div className="grid gap-3 mt-3 min-w-0">
        <p>
          Tệp chứa tiến độ, điểm, ghi chú riêng và thao tác chờ. Hãy giữ tệp
          riêng tư. Mã khôi phục cần lưu riêng.
        </p>
        {saved && (
          <button
            onClick={() => {
              try {
                const b = makeBackup(saved);
                downloadJson(
                  b,
                  "so-an-" + b.trip.active + "-" + Date.now() + ".json",
                );
              } catch {
                warn("Không xuất được bản sao. Hãy thử lại.");
              }
            }}
          >
            Xuất bản sao cá nhân
          </button>
        )}
        <label>
          Đọc bản sao JSON
          <input
            type="file"
            className="block w-full text-xs"
            accept=".json,application/json"
            disabled={busy}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              set(undefined);
              warn("");
              if (!f) return;
              block(true);
              try {
                set(await readBackup(f));
              } catch {
                warn(
                  "Không đọc được tệp. Kiểm tra định dạng, phiên bản nội dung và dung lượng tối đa 8 MB.",
                );
              } finally {
                block(false);
              }
            }}
          />
        </label>
        {file && (
          <>
            <p>
              {file.trip.profiles[file.trip.active].name} ·{" "}
              {new Date(file.created).toLocaleString("vi-VN")} ·{" "}
              {file.pending.length} thao tác chờ
            </p>
            <button onClick={() => view(file)}>Mở bản sao riêng</button>
            {saved && file.pending.length > 0 && (
              <button
                disabled={busy}
                onClick={async () => {
                  if (
                    !confirm(
                      "Gửi lại " +
                        file.pending.length +
                        " thao tác chờ vào chuyến hiện tại? Chỉ tiếp tục với tệp của chính bạn.",
                    )
                  )
                    return;
                  block(true);
                  try {
                    await restore(file);
                  } catch (e) {
                    warn(
                      e instanceof Error ? e.message : "Không phục hồi được.",
                    );
                  } finally {
                    block(false);
                  }
                }}
              >
                Phục hồi thao tác chờ
              </button>
            )}
          </>
        )}
        {problem && <p role="alert">{problem}</p>}
      </div>
    </details>
  );
}
