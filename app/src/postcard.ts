import { getBoardStats } from "../../shared/game";
import { boards, type Trip } from "./storage";

// Draw only shared trip information. Never capture the DOM containing private notes.
export async function savePostcard(
  trip: Trip,
  monument: SVGSVGElement,
  award?: string,
) {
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
  label("Sổ Ấn Kinh Kỳ", 540, 660, 64);
  label("Huế · 4 ngày 3 đêm", 540, 720, 34, blue);
  for (const slot of ["p1", "p2"] as const) {
    const count = Object.values(trip.entries).filter(
      (e) => e.stampedBy === slot,
    ).length;
    label(
      trip.profiles[slot].name + " · " + count + " ấn",
      slot === "p1" ? 285 : 795,
      805,
      38,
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
    890,
    44,
  );
  const rows = Math.ceil(boards.length / 2);
  if (award) label(award, 540, 955, 34, blue);
  const startY = 1020;
  const rowStep =
    rows > 1 ? Math.min(72, Math.floor((1365 - startY) / (rows - 1))) : 0;
  boards.forEach((b, i) => {
    const isLastOdd = boards.length % 2 === 1 && i === boards.length - 1;
    const x = isLastOdd ? 540 : i % 2 ? 795 : 285;
    label(
      b.shortName + " · " + stats[i].done + "/" + b.items.length,
      x,
      startY + Math.floor(i / 2) * rowStep,
      32,
      blue,
      isLastOdd ? 900 : 450,
    );
  });
  const link = document.createElement("a");
  link.download = "so-an-kinh-ky.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
