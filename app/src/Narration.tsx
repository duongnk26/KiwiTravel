import { useEffect, useState, useRef } from "react";
import {
  articles,
  cached,
  getLocal,
  saveLocal,
  type Recording,
} from "./narrations";
import "./narration.css";

const time = (n: number) =>
  Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");

export function Narration({
  station,
  identity,
}: {
  station: string;
  identity: string;
}) {
  const article = articles.find((a) => a.stationIds.includes(station));
  if (!article) return null;
  const { chapters, recording: r, title } = article;
  const chapter = chapters.find((c) => c.stationId === station)!;
  return (
    <section className="narration">
      <strong>{title}</strong>
      {r && (
        <Player
          recording={r}
          positionKey={JSON.stringify([
            "narration",
            identity,
            article.id,
            r.version,
          ])}
          chapter={chapter}
        />
      )}
      <details>
        <summary>
          {chapter.startSec || chapter !== chapters[0]
            ? "Đọc phần " + chapter.title
            : "Xem lời thuyết minh"}
        </summary>
        {chapters.slice(chapters.indexOf(chapter)).map((c) => (
          <div key={c.stationId}>
            {chapters.length > 1 && <strong>{c.title}</strong>}
            <p>{c.transcript}</p>
          </div>
        ))}
      </details>
    </section>
  );
}

function Player({
  recording: r,
  positionKey,
  chapter,
}: {
  recording: Recording;
  positionKey: string;
  chapter: { title: string; startSec: number };
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState("");
  const [error, fail] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, rate] = useState(1);
  const [position, seek] = useState(() => {
    const n = Number(getLocal(positionKey));
    return n > chapter.startSec && n < r.durationSec ? n : chapter.startSec;
  });
  useEffect(() => {
    const audio = ref.current!;
    let active = true,
      objectUrl = "";
    cached(r)
      .catch(() => undefined)
      .then((blob) => {
        if (!active) return;
        if (blob) objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl || r.audioUrl);
      });
    return () => {
      active = false;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [r]);
  function remember(a: HTMLAudioElement) {
    if (!a.readyState) return;
    seek(a.currentTime);
    saveLocal(positionKey, String(a.ended ? 0 : a.currentTime));
  }
  function move(n: number) {
    const target = Math.max(0, Math.min(r.durationSec, n));
    seek(target);
    ref.current!.currentTime = target;
  }
  function play(n: number) {
    const a = ref.current!;
    fail(false);
    if (a.error) a.load();
    move(n);
    a.playbackRate = speed;
    a.play().catch((e) => {
      if (e.name !== "AbortError") fail(true);
    });
  }
  return (
    <>
      <audio
        ref={ref}
        src={url || undefined}
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={(e) => {
          setPlaying(false);
          remember(e.currentTarget);
        }}
        onTimeUpdate={(e) => remember(e.currentTarget)}
        onEnded={() => {
          setPlaying(false);
          seek(0);
          saveLocal(positionKey, "0");
        }}
        onError={() => {
          fail(true);
          setPlaying(false);
        }}
      />
      <div className="listen-controls">
        <button
          disabled={!url}
          onClick={() =>
            playing
              ? ref.current!.pause()
              : play(position >= r.durationSec ? 0 : position)
          }
        >
          {playing
            ? "Tạm dừng"
            : position === chapter.startSec && chapter.startSec
              ? "Nghe từ phần " + chapter.title
              : position > 0 && position < r.durationSec
                ? "Nghe tiếp"
                : "Nghe thuyết minh"}
        </button>
        <span>
          {time(position)} / {time(r.durationSec)}
        </span>
      </div>
      <input
        aria-label="Vị trí nghe"
        type="range"
        min="0"
        max={r.durationSec}
        step="0.1"
        value={position}
        onChange={(e) => move(+e.target.value)}
      />
      <div className="listen-controls">
        <button onClick={() => move(position - 15)}>−15 giây</button>
        <select
          aria-label="Tốc độ nghe"
          value={speed}
          onChange={(e) => {
            rate(+e.target.value);
            ref.current!.playbackRate = +e.target.value;
          }}
        >
          {[0.75, 1, 1.25, 1.5].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
        <button onClick={() => move(position + 15)}>+15 giây</button>
      </div>
      {chapter.startSec > 0 && (
        <div className="listen-controls">
          <button disabled={!url} onClick={() => play(0)}>
            Nghe cả bài Điện Thái Hòa
          </button>
          {position !== chapter.startSec && (
            <button disabled={!url} onClick={() => play(chapter.startSec)}>
              Nghe từ phần {chapter.title}
            </button>
          )}
        </div>
      )}
      {error && (
        <p role="status">
          Không phát được bài. Hãy kiểm tra mạng hoặc đọc lời thuyết minh bên
          dưới.
        </p>
      )}
    </>
  );
}
