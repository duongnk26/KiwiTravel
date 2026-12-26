import { useEffect, useRef, useState } from "react";
import type {
  VisionEvent,
  VisionSiteId,
  VisionSource,
} from "../../shared/vision";
import {
  VISION_SITE_OPTIONS,
  detectSiteFromGps,
  type GpsSiteMatch,
} from "./siteGeo";
import "./vision.css";

const HERITAGE_CHIPS = [
  "Đây là gì?",
  "Đọc & dịch chữ Hán/Nôm",
  "Ý nghĩa hoa văn / kiến trúc",
  "Chuyện lịch sử liên quan",
];

const CUISINE_CHIPS = [
  "Món này là gì?",
  "Cách ăn đúng vị Huế?",
  "Nguồn gốc món này?",
];

export async function compressForVision(file: File): Promise<string> {
  const img = new Image();
  const url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    const attempts: Array<[number, number]> = [
      [1280, 0.78],
      [1024, 0.76],
      [900, 0.72],
      [720, 0.7],
    ];
    for (const [size, quality] of attempts) {
      const scale = Math.min(1, size / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      const jpeg = canvas.toDataURL("image/jpeg", quality).split(",")[1];
      if (jpeg && jpeg.length <= 420000) return jpeg;
    }
  } finally {
    URL.revokeObjectURL(url);
  }
  throw new Error("Ảnh quá lớn, không thể nén để phân tích.");
}

export async function streamVisionRequest(params: {
  siteId: VisionSiteId;
  jpeg: string;
  question?: string;
  signal: AbortSignal;
  onEvent: (ev: VisionEvent) => void;
  fetchImpl?: typeof fetch;
}): Promise<void> {
  const fetchFn = params.fetchImpl ?? fetch;
  const res = await fetchFn("/api/vision", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      siteId: params.siteId,
      jpeg: params.jpeg,
      ...(params.question?.trim() ? { question: params.question.trim() } : {}),
    }),
    signal: params.signal,
  });

  if (!res.ok || !res.body) {
    let msg = "Không thể phân tích ảnh lúc này.";
    try {
      const errJson = await res.json();
      if (errJson?.error) msg = errJson.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(msg);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload) continue;
        try {
          params.onEvent(JSON.parse(payload) as VisionEvent);
        } catch {
          // skip malformed SSE chunk
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export function VisionLens({
  open,
  siteId,
  siteName,
  onClose,
  streamFn = streamVisionRequest,
  compressFn = compressForVision,
  detectGpsFn = detectSiteFromGps,
}: {
  open: boolean;
  siteId: VisionSiteId;
  siteName: string;
  onClose: () => void;
  streamFn?: typeof streamVisionRequest;
  compressFn?: typeof compressForVision;
  detectGpsFn?: typeof detectSiteFromGps;
}) {
  const [activeSiteId, setActiveSiteId] = useState<VisionSiteId>(siteId);
  const [contextSource, setContextSource] = useState<
    "board" | "gps" | "manual"
  >("board");
  const [gpsMatch, setGpsMatch] = useState<GpsSiteMatch | null>(null);
  const [gpsChecking, setGpsChecking] = useState(false);
  const manualOverrideRef = useRef(false);
  const [jpeg, setJpeg] = useState("");
  const [question, setQuestion] = useState("");
  const [phase, setPhase] = useState<"idle" | "beat1" | "beat2" | "done">("idle");
  const [beat1Text, setBeat1Text] = useState("");
  const [beat1Sources, setBeat1Sources] = useState<VisionSource[]>([]);
  const [beat2Query, setBeat2Query] = useState("");
  const [beat2Text, setBeat2Text] = useState("");
  const [beat2Sources, setBeat2Sources] = useState<VisionSource[]>([]);
  const [beat2Note, setBeat2Note] = useState("");
  const [error, setError] = useState("");
  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      abortRef.current = null;
      return;
    }
    manualOverrideRef.current = false;
    setActiveSiteId(siteId);
    setContextSource("board");
    setGpsMatch(null);
    let cancelled = false;
    setGpsChecking(true);
    void detectGpsFn().then((res) => {
      if (cancelled || manualOverrideRef.current) return;
      setGpsChecking(false);
      if (res.status === "matched") {
        setGpsMatch(res.match);
        setActiveSiteId(res.match.siteId);
        setContextSource("gps");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open, siteId, detectGpsFn]);

  if (!open) return null;

  const activeSiteName =
    VISION_SITE_OPTIONS.find((o) => o.id === activeSiteId)?.name ?? siteName;
  const chips = activeSiteId === "cuisine" ? CUISINE_CHIPS : HERITAGE_CHIPS;

  const resetResults = () => {
    setBeat1Text("");
    setBeat1Sources([]);
    setBeat2Query("");
    setBeat2Text("");
    setBeat2Sources([]);
    setBeat2Note("");
    setError("");
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    resetResults();
    setPhase("idle");
    try {
      const compressed = await compressFn(file);
      setJpeg(compressed);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không đọc được ảnh.");
    }
  };

  const handleAnalyze = async (overrideQuestion?: string) => {
    if (!jpeg || !online) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    resetResults();
    setPhase("beat1");
    const q = overrideQuestion !== undefined ? overrideQuestion : question;

    try {
      await streamFn({
        siteId: activeSiteId,
        jpeg,
        question: q,
        signal: controller.signal,
        onEvent: (ev) => {
          if (ev.type === "beat1_delta") {
            setBeat1Text((prev) => prev + ev.text);
          } else if (ev.type === "beat1_done") {
            setBeat1Sources(ev.sources);
            if (!ev.willSearch) setPhase("done");
          } else if (ev.type === "beat2_start") {
            setBeat2Query(ev.query);
            setPhase("beat2");
          } else if (ev.type === "beat2_delta") {
            setBeat2Text((prev) => prev + ev.text);
          } else if (ev.type === "beat2_done") {
            setBeat2Sources(ev.sources);
            if (ev.error) {
              setBeat2Note(
                "Không tải được nguồn mở lúc này · Phần đối chiếu kho phía trên vẫn giữ nguyên.",
              );
            }
            setPhase("done");
          } else if (ev.type === "error") {
            setError(ev.message);
            setPhase("done");
          }
        },
      });
      setPhase((cur) => (cur === "beat1" || cur === "beat2" ? "done" : cur));
    } catch (e) {
      if (controller.signal.aborted) {
        if (phase === "beat2") {
          setBeat2Note("Đã dừng tìm thêm nguồn mở.");
        }
        setPhase("done");
      } else {
        setError(e instanceof Error ? e.message : "Không thể phân tích ảnh.");
        setPhase("done");
      }
    }
  };

  const handleStopBeat2 = () => {
    abortRef.current?.abort();
    setBeat2Note("Đã dừng tìm thêm nguồn mở.");
    setPhase("done");
  };

  return (
    <div
      id="visionLensOverlay"
      role="dialog"
      aria-modal="true"
      aria-label="Soi ảnh Kinh Kỳ"
      className="absolute inset-0 z-40 flex flex-col justify-end"
    >
      <div
        className="absolute inset-0"
        style={{ background: "rgba(20,40,58,0.58)" }}
        onClick={onClose}
      />
      <div className="vision-sheet relative max-h-[92%] flex flex-col">
        <div
          className="flex items-center justify-between gap-2 px-4 py-3 shrink-0"
          style={{ borderBottom: "2px solid var(--vien)" }}
        >
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="hue-serif text-base" style={{ color: "var(--muc)" }}>
              Soi ảnh Kinh Kỳ
            </h2>
            <div className="flex items-center gap-1.5 flex-wrap">
              <label
                htmlFor="visionSiteSelect"
                className="text-xs font-semibold shrink-0"
                style={{ color: "var(--muc-phu)" }}
              >
                {contextSource === "gps" && gpsMatch
                  ? `Theo GPS (~${gpsMatch.distanceMeters}m):`
                  : gpsChecking
                    ? "Đang dò GPS:"
                    : contextSource === "manual"
                      ? "Đã chọn:"
                      : "Theo sổ mở:"}
              </label>
              <select
                id="visionSiteSelect"
                aria-label="Chọn khu vực ngữ cảnh"
                value={activeSiteId}
                onChange={(e) => {
                  manualOverrideRef.current = true;
                  setActiveSiteId(e.target.value as VisionSiteId);
                  setContextSource("manual");
                }}
                className="text-xs font-bold px-2 py-1 rounded-[6px] max-w-[200px]"
                style={{
                  border: "2px solid var(--lam)",
                  background: "var(--lam-nhat)",
                  color: "var(--lam)",
                }}
                title={activeSiteName}
              >
                {VISION_SITE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold px-3 py-2 rounded-[6px] cursor-pointer shrink-0"
            style={{
              border: "2px solid var(--vien)",
              color: "var(--muc)",
              minHeight: 36,
            }}
          >
            Đóng
          </button>
        </div>

        <div className="phone-scroll overflow-y-auto px-4 py-3 space-y-3">
          {!online && (
            <div
              role="status"
              className="text-xs p-3 rounded-[6px]"
              style={{
                background: "var(--do-nhat)",
                border: "2px solid var(--do-son)",
                color: "var(--do-son)",
              }}
            >
              Cần kết nối mạng để soi ảnh AI. Bạn vẫn chơi Bingo ngoại tuyến bình thường.
            </div>
          )}

          <div className="vision-card p-3 space-y-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              aria-label="Chọn hoặc chụp ảnh vật thể"
              className="hidden"
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />

            {jpeg ? (
              <div className="flex items-center gap-3">
                <img
                  src={"data:image/jpeg;base64," + jpeg}
                  alt="Ảnh vật thể cần soi"
                  className="w-20 h-20 object-cover rounded-[6px] shrink-0"
                  style={{ border: "2px solid var(--vien)" }}
                />
                <div className="flex-1 space-y-2">
                  <p className="text-xs" style={{ color: "var(--muc-phu)" }}>
                    Ảnh đã nén gọn (đã xóa EXIF vị trí).
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-bold px-3 py-1.5 rounded-[6px] cursor-pointer"
                    style={{
                      border: "2px solid var(--lam)",
                      color: "var(--lam)",
                      background: "var(--lam-nhat)",
                    }}
                  >
                    Chụp / chọn ảnh khác
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-4 text-sm font-bold rounded-[6px] cursor-pointer"
                style={{
                  border: "2px dashed var(--lam)",
                  background: "var(--lam-nhat)",
                  color: "var(--lam)",
                  minHeight: 56,
                }}
              >
                Chụp ảnh vật thể hoặc chọn từ thư viện
              </button>
            )}

            <div className="flex flex-wrap gap-1.5">
              {chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuestion(chip)}
                  className={
                    "vision-chip " + (question === chip ? "vision-chip-active" : "")
                  }
                >
                  {chip}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={300}
                placeholder="Gõ câu hỏi (hoặc để trống để tự phân tích)"
                className="flex-1 text-xs px-3 py-2 rounded-[6px]"
                style={{
                  border: "2px solid var(--vien)",
                  background: "var(--the)",
                  color: "var(--muc)",
                  minHeight: 40,
                }}
              />
              <button
                type="button"
                disabled={!jpeg || !online || phase === "beat1"}
                onClick={() => void handleAnalyze()}
                className="text-xs font-bold px-4 py-2 rounded-[6px] cursor-pointer disabled:opacity-50"
                style={{
                  background: "var(--lam)",
                  color: "#ffffff",
                  minHeight: 40,
                }}
              >
                {phase === "beat1" ? "Đang soi..." : "Phân tích"}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="text-xs p-3 rounded-[6px]"
              style={{
                background: "var(--do-nhat)",
                border: "2px solid var(--do-son)",
                color: "var(--do-son)",
              }}
            >
              {error}
            </div>
          )}

          {(phase === "beat1" || beat1Text) && (
            <section className="vision-card-kb p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="vision-badge-kb">Từ kho sử liệu Huế</span>
                {phase === "beat1" && (
                  <span
                    className="flex items-center gap-1.5 text-xs font-semibold"
                    style={{ color: "var(--lam)" }}
                  >
                    <span className="vision-pulse" aria-hidden="true" />
                    Đang đối chiếu kho...
                  </span>
                )}
              </div>
              <div className="text-sm whitespace-pre-wrap leading-relaxed">
                {beat1Text || "Đang quan sát ảnh và tra kho sử liệu..."}
              </div>
              {beat1Sources.length > 0 && (
                <div
                  className="pt-2 text-xs flex flex-wrap gap-1.5"
                  style={{
                    borderTop: "1px solid var(--vien)",
                    color: "var(--muc-phu)",
                  }}
                >
                  <span className="font-semibold">Nguồn kho:</span>
                  {beat1Sources.map((s) => (
                    <span
                      key={s.label + (s.url ?? "")}
                      className="px-2 py-0.5 rounded-[4px]"
                      style={{
                        background: "var(--lam-nhat)",
                        color: "var(--lam)",
                      }}
                    >
                      {s.label}
                    </span>
                  ))}
                </div>
              )}
            </section>
          )}

          {(phase === "beat2" || beat2Text || beat2Note) && (
            <section className="vision-card-open p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="vision-badge-open">
                  Nguồn mở bổ sung · Tham khảo ngoài kho
                </span>
                {phase === "beat2" && (
                  <button
                    type="button"
                    onClick={handleStopBeat2}
                    className="text-xs font-bold px-2.5 py-1 rounded-[6px] cursor-pointer"
                    style={{
                      border: "2px solid var(--do-son)",
                      color: "var(--do-son)",
                      background: "var(--the)",
                    }}
                  >
                    Dừng
                  </button>
                )}
              </div>

              {phase === "beat2" && !beat2Text && (
                <div
                  role="status"
                  className="flex items-center gap-2 text-xs font-semibold py-1"
                  style={{ color: "var(--lam)" }}
                >
                  <span className="vision-pulse" aria-hidden="true" />
                  <span>
                    Đang tìm thêm nguồn mở
                    {beat2Query ? `: “${beat2Query}”` : "..."}
                  </span>
                </div>
              )}

              {beat2Text && (
                <div className="text-sm whitespace-pre-wrap leading-relaxed">
                  {beat2Text}
                </div>
              )}

              {beat2Note && (
                <p className="text-xs" style={{ color: "var(--muc-phu)" }}>
                  {beat2Note}
                </p>
              )}

              {beat2Sources.length > 0 && (
                <div
                  className="pt-2 text-xs space-y-1"
                  style={{
                    borderTop: "1px solid var(--vien)",
                    color: "var(--muc-phu)",
                  }}
                >
                  <div className="font-semibold">Nguồn web tham khảo:</div>
                  <ul className="space-y-1">
                    {beat2Sources.map((s) => (
                      <li key={s.url ?? s.label}>
                        {s.url ? (
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline font-medium"
                            style={{ color: "var(--lam)" }}
                          >
                            {s.label}
                          </a>
                        ) : (
                          <span>{s.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          <p className="text-xs text-center" style={{ color: "var(--muc-phu)" }}>
            Nội dung do AI tổng hợp hỗ trợ tham quan · Không thay thế biển thuyết minh tại di tích.
          </p>
        </div>
      </div>
    </div>
  );
}
