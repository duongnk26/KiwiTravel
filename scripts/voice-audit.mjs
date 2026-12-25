import fs from "node:fs";
import { createHash } from "node:crypto";
import { catalog, productionCatalog, inspect } from "./voice.mjs";

const hash = (x) => createHash("sha256").update(x).digest("hex");
import { analyze } from "./voice-signal.mjs";
const round = (x) => +x.toFixed(2);
function read(row, root = ".voice") {
  const file = root + "/" + row.file;
  const job = JSON.parse(fs.readFileSync(file + ".json"));
  if (
    job.sha256 !== hash(fs.readFileSync(file)) ||
    job.fingerprint !==
      hash(
        JSON.stringify({
          text: row.text,
          voiceId: "dieu-ly",
          engine: "v4",
          speed: 1,
        }),
      )
  )
    throw Error("Sai mã băm hoặc cấu hình " + file);
  return { id: row.id, title: row.title, ...inspect(file, row, analyze) };
}
const allRows = productionCatalog();
const rows = allRows
  .filter((r) => fs.existsSync(".voice/" + r.file))
  .map((r) => read(r));
if (!rows.length) throw Error("Chưa có MP3");
const old = ".voice/take1";
const ref = catalog().find((r) => r.id === "ls-03");
const baseline = fs.existsSync(old + "/" + ref.file) ? read(ref, old) : null;
const levels = rows.map((r) => r.rmsDb).sort((a, b) => a - b);
const median = levels[Math.floor(rows.length / 2)];
for (const r of rows) {
  r.alerts = [];
  r.review = [];
  if (r.clips) r.alerts.push("chạm ngưỡng");
  if (r.gap >= 2) r.alerts.push("khoảng lặng");
  if (Math.abs(r.rmsDb - median) > 2) r.alerts.push("âm lượng");
  if (r.ratio >= 1.1) r.review.push("0–15 s");
  if (r.wordsPerMinute >= 185) r.review.push("nhịp toàn bài");
  if (r.peak > -1) r.review.push("đỉnh cao");
}
const range = (k) =>
  Math.min(...rows.map((r) => r[k])) +
  " đến " +
  Math.max(...rows.map((r) => r[k]));
const ls = rows.find((r) => r.id === "ls-03");
const lines = [
  "# Đợt 22A · Kiểm tra MP3 trên máy",
  "",
  rows.length +
    "/" +
    allRows.length +
    " bài đã giải mã và khớp SHA-256 cùng cấu hình kịch bản Diệu Ly v4, 1.0x. Tổng " +
    round(rows.reduce((s, r) => s + r.seconds, 0)) +
    " giây.",
  "",
  "**" +
    rows.filter((r) => !r.alerts.length).length +
    " bài qua kiểm tra tín hiệu.** Cảnh báo khi có mẫu chạm ngưỡng, khoảng lặng từ 2 giây hoặc RMS lệch quá 2 dB so với trung vị " +
    median +
    " dBFS.",
  "",
  "RMS từ " +
    range("rmsDb") +
    " dBFS. Đỉnh mẫu từ " +
    range("peak") +
    " dBFS. Tốc độ từ " +
    range("wordsPerMinute") +
    " tiếng/phút, tính theo các đơn vị cách nhau bởi khoảng trắng, gồm cả thời gian nghỉ.",
  "",
  "## Gợi ý nghe đối chiếu",
  "",
  "Mốc sàng lọc nội bộ gồm tốc độ từ 185 tiếng/phút, đỉnh mẫu trên −1 dBFS hoặc mật độ đỉnh năng lượng trong 15 giây đầu cao hơn phần sau ít nhất 10% sau làm tròn. Những dấu hiệu này không xác nhận lỗi. Giữ nguyên kết quả các bài đã duyệt.",
  "",
  ...rows
    .filter((r) => r.alerts.length || r.review.length)
    .map(
      (r) =>
        "- " +
        r.id +
        " · " +
        r.title +
        " — " +
        [...r.alerts, ...r.review].join(", "),
    ),
  "",
  ...(baseline && ls
    ? [
        "Nhã nhạc cũ có tỷ lệ đầu bài " +
          baseline.ratio +
          " và tốc độ " +
          baseline.wordsPerMinute +
          " tiếng/phút. Bản đang dùng là " +
          ls.ratio +
          " và " +
          ls.wordsPerMinute +
          " tiếng/phút. Lỗi từng nghe ở bản cũ nằm dưới ngưỡng tỷ lệ 1,10 nên vẫn cần nghe để phát hiện lỗi phát âm, rè, mất chữ và lệch nhịp.",
        "",
      ]
    : []),
  "## Chi tiết",
  "",
  "Khoảng lặng dài nhất được ghi theo thời điểm bắt đầu và độ dài tính bằng giây, đo trên khung 20 ms dưới −50 dBFS. Tỷ lệ đầu bài dùng số đỉnh năng lượng mỗi giây, đỉnh từ −35 dBFS, dao động ít nhất 6 dB và cách nhau tối thiểu 120 ms. Đây chỉ là chỉ báo nhịp, không đếm âm tiết.",
  "",
  "| Mã | Bài | Giây | Tiếng/phút | RMS dBFS | Đỉnh dBFS | Mẫu chạm ngưỡng | Lặng từ (s) | Dài (s) | Tỷ lệ đầu bài |",
  "|---|---|---:|---:|---:|---:|---:|---:|---:|---:|",
  ...rows.map((r) =>
    [
      "",
      r.id,
      r.title,
      r.seconds,
      r.wordsPerMinute,
      r.rmsDb,
      r.peak,
      r.clips,
      r.start,
      r.gap,
      r.ratio,
      "",
    ].join("|"),
  ),
  "",
];
fs.writeFileSync(".voice/audit.json", JSON.stringify(rows, null, 2));
fs.writeFileSync(".voice/audit.md", lines.join("\n"));
console.log(lines.slice(0, 5).join("\n"));
if (rows.some((r) => r.alerts.length)) process.exitCode = 1;
