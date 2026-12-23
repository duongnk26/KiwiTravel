import { getBoardStats } from "../../shared/game";
import { boards, type Trip } from "./storage";

// Draw only shared trip information. Never capture the DOM containing private notes.
export async function savePostcard(trip: Trip, monument: SVGSVGElement) {
  const art = monument.cloneNode(true) as SVGSVGElement;
  art.setAttribute("width", "1080");
  art.setAttribute("height", "576");
  const style = getComputedStyle(monument);
  const source = new XMLSerializer()
    .serializeToString(art)
    .replace(/var\((--[\w-]+)\)/g, (_, key) =>
      style.getPropertyValue(key).trim(),
    );
  const picture = new Image();
  picture.src =
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
  await Promise.all([picture.decode(), document.fonts.ready]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1440;
  const ctx = canvas.getContext("2d")!;
  const ink = "#14283A",
    blue = "#2B5C94";
  ctx.fillStyle = "#F3F6F7";
  ctx.fillRect(0, 0, 1080, 1440);
  ctx.drawImage(picture, 0, 0);
  ctx.strokeStyle = blue;
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 1032, 1392);
  function label(
    value: string,
    x: number,
    y: number,
    size: number,
    color = ink,
    max = 940,
  ) {
    ctx.fillStyle = color;
    ctx.font =
      size > 48
        ? '700 64px "Source Serif 4 Variable", serif'
        : "600 " + size + 'px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(value, x, y, max);
  }
  const stats = boards.map((b) => getBoardStats(b, trip.entries));
  const total = stats.reduce((n, s) => n + s.done, 0);
  const lines = stats.reduce((n, s) => n + s.won.length, 0);
  label("Sổ Ấn Kinh Kỳ", 540, 675, 64);
  label("Huế · 4 ngày 3 đêm", 540, 745, 34, blue);
  for (const slot of ["p1", "p2"] as const) {
    const count = Object.values(trip.entries).filter(
      (e) => e.stampedBy === slot,
    ).length;
    label(
      trip.profiles[slot].name + " · " + count + " ấn",
      slot === "p1" ? 285 : 795,
      855,
      39,
      slot === "p1" ? "#B8332B" : blue,
      450,
    );
  }
  label(
    total +
      "/" +
      Object.keys(trip.entries).length +
      " dấu ấn · " +
      lines +
      " Bingo",
    540,
    960,
    46,
  );
  boards.forEach((b, i) =>
    label(
      b.shortName + " · " + stats[i].done + "/" + b.items.length,
      i % 2 ? 795 : 285,
      1070 + Math.floor(i / 2) * 85,
      34,
      blue,
      450,
    ),
  );
  const link = document.createElement("a");
  link.download = "so-an-kinh-ky.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
