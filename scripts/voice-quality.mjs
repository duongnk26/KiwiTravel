import fs from "node:fs";
import { inventory } from "./voice-review.mjs";
import { inspect } from "./voice.mjs";
import { analyze, loudness, classify } from "./voice-signal.mjs";
import { manifest } from "./voice-manifest.mjs";

const final = process.argv.includes("--final");
const media = new Map(),
  catalog = inventory(".voice", media);
const rows = [],
  missing = [],
  errors = [];
for (const {
  id,
  title,
  takes: [take],
} of catalog) {
  if (!take) {
    missing.push(id);
    continue;
  }
  try {
    const metrics = inspect(
      media.get("/mp3/" + take.key),
      take,
      (pcm, rate) => ({ ...analyze(pcm, rate), ...loudness(pcm, rate) }),
    );
    if (metrics.seconds !== take.seconds)
      throw Error("Thời lượng khác hồ sơ MP3");
    rows.push({
      id,
      title,
      key: take.key,
      version: take.version,
      status: take.status,
      ...metrics,
    });
  } catch (e) {
    errors.push(id + " · " + e.message.split("\n")[0]);
  }
}
const median = classify(rows);
const problems = rows.filter((r) => r.alerts.length);
const approved = rows.filter((r) => r.status === "Đạt");
const priority = (r) =>
  r.alerts.length
    ? 0
    : r.status === "Cần sửa"
      ? 1
      : r.status === "Đã tạo lại"
        ? 2
        : r.status !== "Đạt" && r.review.length
          ? 3
          : 4;
const queue = rows
  .filter((r) => priority(r) < 4)
  .sort((a, b) => priority(a) - priority(b));
if (final) {
  if (approved.length !== catalog.length)
    errors.push("Chưa duyệt đủ " + catalog.length + " bài");
  try {
    manifest(".voice", true);
  } catch (e) {
    errors.push(e.message);
  }
}
const ok = rows.length > 0 && !errors.length && !problems.length;
const lines = [
  "# Đợt " + (final ? "24B · Nghiệm thu" : "24A · Kiểm tra các bản hiện có"),
  "",
  rows.length +
    "/" +
    catalog.length +
    " bài đo được · " +
    approved.length +
    " đã duyệt · " +
    problems.length +
    " cảnh báo kỹ thuật · " +
    missing.length +
    " chưa tạo.",
  "Trung vị " +
    (median ?? "—") +
    " LUFS. " +
    (final && ok
      ? "Đủ điều kiện nghiệm thu."
      : "Kết quả đo không tự thay đổi phiếu duyệt."),
  ...errors.map((e) => "- " + e),
  "",
  "## Ưu tiên nghe lại",
  "",
  ...queue.map(
    (r) =>
      "- " +
      [
        r.id,
        r.title,
        "Bản " + r.version,
        r.status,
        ...r.alerts,
        ...r.review,
      ].join(" · "),
  ),
  ...(queue.length ? [] : ["Không có bài cần ưu tiên."]),
  "",
  "## Còn thiếu",
  "",
  missing.join(", ") || "Không còn bài thiếu.",
  "",
  "## Từng bản mới nhất",
  "",
  "| Mã | Bài | Bản | Duyệt | Giây | LUFS | Đầu so với sau (LU) | Nhịp đầu/sau | Tiếng/phút | Đỉnh dBFS | Lặng dài nhất (s) | Gợi ý |",
  "|---|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---|",
  ...rows.map((r) =>
    [
      "",
      r.id,
      r.title,
      r.version,
      r.status,
      r.seconds,
      r.lufs,
      r.introDelta,
      r.ratio,
      r.wordsPerMinute,
      r.peak,
      r.gap,
      [...r.alerts, ...r.review].join(", "),
      "",
    ].join("|"),
  ),
  "",
];
fs.writeFileSync(
  ".voice/quality.json",
  JSON.stringify({ final, ok, median, missing, errors, rows }, null, 2),
);
fs.writeFileSync(".voice/quality.md", lines.join("\n"));
console.log(lines.slice(0, lines.indexOf("## Còn thiếu")).join("\n"));
if (!ok) process.exitCode = 1;
