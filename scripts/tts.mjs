import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

const dir = "docs/thuyet-minh/";
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const routes = read("data/hue-routes.json").sites;
const { historicalSites: sites, extraCategories } = read(
  "data/hue-stations.json",
);
const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
// Published track names remain stable when question titles change.
const trackTitles = new Map(Object.entries({
  "td-05": "Hòa Khiêm",
  "kd-05": "Bậc Rồng", "kd-07": "Khảm sành sứ", "ad-05": "Tầng 2 Hoàng Gia",
  "bt-03": "Vạc đồng & Pháp lam", "ar-01": "Rồng 5 móng", "ar-08": "Chữ Thọ",
}));
export const stations = sites.flatMap(({ id: site, items }) => {
  const names = new Map(items.map((x) => [x.id, x.title]));
  const order = routes[site].stops.map((x) => x.id);
  assert.deepEqual([...order].sort(), items.map((x) => x.id).sort());
  // Đợt 27 retains the six original museum recordings and the nine original Tự Đức recordings.
  const recorded = site === "bao-tang-co-vat"
    ? ["bt-01", "bt-02", "bt-03", "bt-04", "bt-05", "bt-06"]
    : site === "tu-duc"
      ? order.filter((id) => !/^td-1[012]$/.test(id))
      : order;
  return recorded.map((id) => {
    const title = trackTitles.get(id) ?? names.get(id);
    return {
      site,
      id,
      title,
      path: "audio/" + site + "/" + id + "-" + slug(title) + ".mp3",
    };
  });
});
const ids = new Set(stations.map((s) => s.id));
assert.equal(sites.length, 8);
assert.equal(stations.length, 67);
assert.equal(ids.size, 67);
assert.equal(new Set(stations.map((s) => s.path)).size, 67);

export function problems(text) {
  const errors = [];
  if (!text) return ["Thiếu lời đọc"];
  if (/[^\p{L}\p{M} ,.?!\n-]/u.test(text))
    errors.push("Có số, ký tự cấm hoặc tag");
  if (text.replace(/(?<!\p{L})(héc-ta|ki-lô-mét)(?!\p{L})/gu, "").includes("-"))
    errors.push("Gạch nối chưa chuẩn");
  if (
    /(?<!\p{L})(?:km|ha|cm|m|mm|kg|km2|m2|TP|TS|GS|[A-ZĐ]{2,})(?!\p{L})/u.test(
      text,
    )
  )
    errors.push("Kiểm tra đơn vị hoặc viết tắt");
  if (!text.includes("\n\n")) errors.push("Thiếu khoảng nghỉ giữa các ý");
  text
    .split(/[.?!]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((s, i) => {
      const n = s.split(/\s+/).length;
      if (n > 25) errors.push("Câu " + (i + 1) + " dài " + n + " từ");
    });
  return errors;
}
export function csv(rows) {
  return (
    rows
      .map((row) =>
        row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","),
      )
      .join("\r\n") + "\r\n"
  );
}
const tokens = (n) => (n * 12) / 10;
export function prepare(input, catalog = stations) {
  const ids = new Set(catalog.map((s) => s.id));
  assert.equal(ids.size, catalog.length);
  assert.equal(new Set(catalog.map((s) => s.path)).size, catalog.length);
  const drafts = new Map();
  const terms = new Map();
  for (const d of input) {
    const id = d.station_id;
    assert(ids.has(id) && !drafts.has(id), "Mã lạ hoặc trùng " + id);
    drafts.set(id, d);
  }
  const rows = [
    [
      "site_slug",
      "station_id",
      "title",
      "audio_file",
      "script_tts",
      "char_count",
      "est_tokens",
    ],
  ];
  const issues = [];
  let count = 0,
    ready = 0;
  const report = [
    "# VieNeu · Diệu Linh · 1.0x",
    "",
    "| Trạm | Ký tự | Token ước tính | Kiểm tra |",
    "|---|---:|---:|---|",
  ];
  const preview = [
    "# Bản chờ duyệt · VieNeu · Diệu Linh · 1.0x",
    "Chỉ phần lời kể dùng để tạo giọng. Đối chiếu từng mã với [hồ sơ](../tien-do.md).",
  ];
  const md = ["# Kịch bản thuyết minh Huế"];
  for (const { site, id, title, path } of catalog) {
    const draft = drafts.get(id);
    const text = (draft?.script_tts ?? "")
      .normalize("NFC")
      .replace(/\r\n?/g, "\n")
      .trim();
    const n = [...text].length;
    count += n;
    const errors = problems(text);
    if (draft) {
      assert(Array.isArray(draft.terms), id + " thiếu danh sách từ");
      for (const raw of draft.terms) {
        const term = raw.trim().normalize("NFC");
        if (
          !term ||
          !new RegExp(
            `(?<![\\p{L}\\p{M}])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{M}])`,
            "u",
          ).test(text)
        ) {
          errors.push("Rà lại tên " + term);
          continue;
        }
        if (!terms.has(term)) terms.set(term, new Set());
        terms.get(term).add(id);
      }
      issues.push(...errors.map((error) => id + " · " + error));
      const r = draft.review;
      if (
        !r?.by?.trim() ||
        !r.version?.trim() ||
        !/^\d{4}-\d{2}-\d{2}$/.test(r.date)
      )
        errors.push("Chưa duyệt");
    }
    if (!draft) issues.push(id + " · Thiếu lời đọc");
    if (!errors.length) ready++;
    report.push(
      "| " +
        id +
        " · " +
        title +
        " | " +
        n +
        " | " +
        tokens(n) +
        " | " +
        (errors.join(", ") || "Đạt") +
        " |",
    );
    rows.push([site, id, title, path, text, n, tokens(n)]);
    preview.push(
      "## " + id + " · " + title,
      [
        site,
        path,
        n + " ký tự",
        tokens(n) + " token",
        errors.join(", ") || "Đạt",
      ].join(" · "),
      "> Nghe thử riêng các cụm sau khi có giọng đọc\n> " +
        (draft?.terms.join(", ") || "—"),
      text,
    );
    md.push("## " + id + " · " + title, path, text);
  }
  const total = tokens(count);
  const summary =
    "Đủ điều kiện " +
    ready +
    "/" +
    catalog.length +
    ". Tổng est_tokens " +
    total +
    " / 150000. " +
    (total >= 150000
      ? "Vượt giới hạn."
      : total > 120000
        ? "Vượt mục tiêu mềm."
        : "");
  report.splice(2, 0, summary, "");
  rows.push(["TOTAL", "", "", "", "", count, total]);
  md.push("Tổng est_tokens " + total);
  return {
    withinLimit: total < 150000,
    issues,
    ok: ready === catalog.length && total < 150000,
    report: report.join("\n") + "\n",
    scripts: csv(rows),
    preview: [...preview, "Tổng est_tokens " + total].join("\n\n") + "\n",
    markdown: md.join("\n\n") + "\n",
    dictionary: csv([
      ["term", "station_ids", "status"],
      ...Array.from(terms, ([term, set]) => [
        term,
        [...set].join(" "),
        "Chờ nghe thử",
      ]),
    ]),
  };
}
export function portfolio() {
  const index = readFileSync(dir + "tien-do.md", "utf8");
  const files = new Map();
  for (const [, id, version, file] of index.matchAll(
    /^\| ([a-z]{2}-\d{2}) \|.*?\[Bản (v\d+)\]\((ban-nhap\/[\w-]+\.md)\)/gm,
  )) {
    assert(!files.has(id), id);
    const doc = readFileSync(dir + file, "utf8");
    const header = doc.split("\n")[2];
    assert(
      header.split(" · ")[0].split(", ").includes(id) &&
        header.split(" · ")[1] === version,
      id + " sai hồ sơ hoặc phiên bản",
    );
    assert(doc.includes("https://"), id + " thiếu liên kết nguồn");
    files.set(id, { file, version });
  }
  assert.equal(files.size, 97);
  const catalog = [...stations];
  for (const site of ["architecture", "cuisine", "lifestyle"]) {
    for (const { id, title } of extraCategories[site].items) {
      const slug = files.get(id).file.slice("ban-nhap/".length, -3);
      assert(slug.startsWith(id + "-"));
      catalog.push({ site, id, title: trackTitles.get(id) ?? title, path: `audio/${site}/${slug}.mp3` });
    }
  }
  assert.equal(catalog.length, 97);
  const themes = read(dir + "tts-chuyen-de.json");
  assert.equal(themes.length, 30);
  assert(themes.every((d) => !ids.has(d.station_id)));
  const input = [...read(dir + "tts.json"), ...themes];
  const result = prepare(input, catalog);
  const seen = new Map();
  const audit = [
    "# Đối chiếu 97 bài · VieNeu · Diệu Linh · 1.0x",
    "",
    "Mỗi phiên bản dẫn tới hồ sơ nguồn và ghi chú khảo sát. Độ dài câu tính theo khoảng trắng.",
    "",
    "| Trạm | Hồ sơ | Đoạn | Từ | Câu dài nhất | Cụm phát âm |",
    "|---|---|---:|---:|---:|---:|",
  ];
  for (const { id, title } of catalog) {
    const { file, version } = files.get(id);
    const draft = input.find((d) => d.station_id === id);
    assert(draft, id + " thiếu bản thảo");
    if (draft.review) assert.equal(draft.review.version, version, id);
    const text = draft.script_tts
      .normalize("NFC")
      .replace(/\r\n?/g, "\n")
      .trim();

    assert(
      !/[?!]|hãy (nhìn|tìm|đếm)|bạn có (thấy|nhận ra)|mở đáp án|trạm tiếp theo/iu.test(
        text,
      ),
      id + " cần rà lời dẫn",
    );
    const sentences = text
      .split(".")
      .map((s) => s.trim())
      .filter(Boolean);
    for (const line of sentences) {
      assert(
        !seen.has(line),
        id + " lặp câu với " + seen.get(line) + " · " + line,
      );
      seen.set(line, id);
    }
    const longest = Math.max(...sentences.map((s) => s.split(/\s+/).length));
    audit.push(
      `| ${id} · ${title} | [${version}](../../${file}) | ${text.split("\n\n").length} | ${text.split(/\s+/).length} | ${longest} | ${draft.terms.length} |`,
    );
  }
  return { ...result, audit: audit.join("\n") + "\n" };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = prepare(read(dir + "tts.json"));
  const save = (name, data) => writeFileSync(dir + name, data);
  mkdirSync(dir + "exports", { recursive: true });
  save("exports/validation-report.md", result.report);
  save("exports/pronunciation.csv", result.dictionary);
  save("exports/tts_scripts.preview.csv", result.scripts);
  save("exports/tts_scripts.preview.md", result.preview);
  console.log(result.report.split("\n")[2]);
  if (process.argv.includes("--all")) {
    const all = portfolio();
    const folder = "exports/97/";
    mkdirSync(dir + folder, { recursive: true });
    save(folder + "validation-report.md", all.report);
    save(folder + "pronunciation.csv", all.dictionary);
    save(folder + "tts_scripts.preview.csv", all.scripts);
    save(
      folder + "tts_scripts.preview.md",
      all.preview.replace("../tien-do.md", "../../tien-do.md"),
    );
    save(folder + "doi-chieu.md", all.audit);
    console.log(all.report.split("\n")[2]);
    if (all.issues.length || !all.withinLimit) process.exitCode = 1;
  } else if (process.argv.includes("--export")) {
    if (!result.ok) {
      console.error("Chưa thể xuất bản chốt. Xem exports/validation-report.md");
      process.exitCode = 1;
    } else {
      save("exports/tts_scripts.csv", result.scripts);
      save("exports/tts_scripts.md", result.markdown);
    }
  }
}
