import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import data from "../../data/hue-stations.json";
import {
  stationAudio,
  cached,
  getLocal,
  saveLocal,
  type StationAudio,
} from "./narrations";

const titles = new Map(
  [...data.historicalSites, ...Object.values(data.extraCategories)].flatMap(
    (group) => group.items.map((item) => [item.id, item.title] as const),
  ),
);
const time = (n: number) =>
  Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
const key = (r: StationAudio) => "soan-position:" + r.audioUrl;
function saved(r: StationAudio) {
  const n = Number(getLocal(key(r)));
  return n > 0 && n < r.durationSec ? n : 0;
}
export function StationPlayer({
  station,
  slot,
}: {
  station: string | null;
  slot: HTMLDivElement | null;
}) {
  const candidate =
    station ? stationAudio.get(station) : undefined;
  const ref = useRef<HTMLAudioElement>(null);
  const [track, setTrack] = useState<StationAudio>();
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [expanded, expand] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [local, setLocal] = useState<{ track: StationAudio; file?: Blob }>();
  const blob = useRef("");
  useEffect(() => {
    if (!candidate || candidate === track) return;
    let cancelled = false;
    const check = () => {
      cached(candidate)
        .catch(() => undefined)
        .then((file) => {
          if (!cancelled) {
            setLocal({ track: candidate, file });
          }
        });
    };
    check();
    window.addEventListener("audio-cache-changed", check);
    return () => {
      cancelled = true;
      window.removeEventListener("audio-cache-changed", check);
    };
  }, [candidate, track]);
  useEffect(() => {
    const a = ref.current!;
    return () => {
      if (!a.hasAttribute("src")) return;
      a.pause();
      a.removeAttribute("src");
      a.load();
      if (blob.current) URL.revokeObjectURL(blob.current);
    };
  }, []);
  function close() {
    const a = ref.current!;
    a.pause();
    a.removeAttribute("src");
    a.load();
    if (blob.current) URL.revokeObjectURL(blob.current);
    blob.current = "";
    setLocal(undefined);
    setPlaying(false);
    setTrack(undefined);
    setError(false);
    expand(false);
  }
  function seek(n: number) {
    const a = ref.current!;
    const target = Math.max(0, Math.min(n, track!.durationSec));
    a.currentTime = target;
    setPosition(target);
    saveLocal(key(track!), String(target));
  }
  function toggle(r: StationAudio) {
    const a = ref.current!;
    if (track === r && !a.paused) {
      a.pause();
      return;
    }
    setError(false);
    if (track !== r || a.error) {
      if (blob.current) URL.revokeObjectURL(blob.current);
      blob.current =
        local?.track === r && local.file && !a.error
          ? URL.createObjectURL(local.file)
          : "";
      a.src = blob.current || r.audioUrl;
      setTrack(r);
      expand(false);
      const start = saved(r);
      a.currentTime = start;
      setPosition(start);
    }
    a.playbackRate = speed;
    const url = a.src;
    a.play().catch((e) => {
      if (a.src === url && e.name !== "AbortError") {
        setError(true);
        setPlaying(false);
      }
    });
  }
  const here = track && track === candidate;
  const controls = track && (
    <section className="narration station-player">
      <div className="listen-controls">
        {!here && (
          <button
            className="audio-title"
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            {titles.get(track.stationId)} {expanded ? "▾" : "▴"}
          </button>
        )}
        <button className="audio-play" onClick={() => toggle(track)}>
          {error ? "Thử lại" : playing ? "Tạm dừng" : "Nghe tiếp"}
        </button>
        {here && (
          <span>
            {time(position)} / {time(track.durationSec)}
          </span>
        )}
        <button aria-label="Đóng trình nghe" onClick={close}>
          ✕
        </button>
      </div>
      {(here || expanded) && (
        <>
          {!here && (
            <span>
              {time(position)} / {time(track.durationSec)}
            </span>
          )}
          <input
            aria-label="Vị trí nghe"
            type="range"
            min={0}
            max={track.durationSec}
            step={0.1}
            value={position}
            onChange={(e) => seek(+e.target.value)}
          />
          <div className="listen-controls">
            <button onClick={() => seek(position - 10)}>−10 giây</button>
            <select
              aria-label="Tốc độ nghe"
              value={speed}
              onChange={(e) => {
                setSpeed(+e.target.value);
                ref.current!.playbackRate = +e.target.value;
              }}
            >
              {[0.75, 1, 1.1, 1.25, 1.5].map((n) => (
                <option key={n} value={n}>
                  {n}×
                </option>
              ))}
            </select>
            <button onClick={() => seek(position + 10)}>+10 giây</button>
          </div>
        </>
      )}
      {error && (
        <p role="status">
          Không phát được bài. Hãy kiểm tra kết nối rồi thử lại.
        </p>
      )}
    </section>
  );
  return (
    <>
      <audio
        ref={ref}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={(e) => setPlaying(!e.currentTarget.paused)}
        onTimeUpdate={(e) => {
          const a = e.currentTarget;
          if (track && a.readyState && !a.ended) {
            setPosition(a.currentTime);
            saveLocal(key(track), String(a.currentTime));
          }
        }}
        onEnded={() => {
          if (track) saveLocal(key(track), "0");
          close();
        }}
        onError={(e) => {
          if (e.currentTarget.error) {
            setError(true);
            setPlaying(false);
          }
        }}
      />
      {station
        ? slot &&
          createPortal(
            <>
              {controls}
              {candidate && !here && (
                <section className="narration station-player">
                  <div className="listen-controls">
                    <button
                      className="audio-play"
                      disabled={local?.track !== candidate}
                      onClick={() => toggle(candidate)}
                    >
                      {saved(candidate)
                        ? "Nghe tiếp thuyết minh"
                        : "Nghe thuyết minh"}
                    </button>
                    <span>{time(candidate.durationSec)}</span>
                  </div>
                </section>
              )}
            </>,
            slot,
          )
        : controls}
    </>
  );
}
