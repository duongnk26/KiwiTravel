import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const STATIONS_PATH = path.join(ROOT, "data/hue-stations.json");
const DRAFTS_DIR = path.join(ROOT, "docs/thuyet-minh/ban-nhap");
const RAW_DIR = path.join(ROOT, "knowledge/raw");
const BUILT_DIR = path.join(ROOT, "knowledge/built");

function parseDraftMarkdown(md) {
  const storyMatch = md.match(/## Lời kể\s+([\s\S]*?)(?=\n## |\n# |$)/);
  const story = storyMatch
    ? storyMatch[1]
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .join(" ")
    : "";

  const avoidErrors = [];
  const avoidMatch = md.match(/Đã cân nhắc bỏ:\s*\n([\s\S]*?)(?=\n## |\n\n[^-]|$)/);
  if (avoidMatch) {
    for (const line of avoidMatch[1].split(/\r?\n/)) {
      const m = line.match(/^\s*-\s+(.+)/);
      if (m) avoidErrors.push(m[1].trim());
    }
  }
  return { story, avoidErrors };
}

function normalizeSources(rawSources = []) {
  return rawSources.map((s) => {
    const str = String(s).trim();
    const urlMatch = str.match(/https?:\/\/[^\s)>"']+/);
    if (urlMatch) {
      const url = urlMatch[0].replace(/[.,;]+$/, "");
      const host = url.replace(/^https?:\/\/(?:www\.)?/, "").split("/")[0];
      return { label: host, url };
    }
    return { label: str };
  });
}

function loadDraftMap() {
  const map = new Map();
  if (!fs.existsSync(DRAFTS_DIR)) return map;
  for (const file of fs.readdirSync(DRAFTS_DIR)) {
    if (!file.endsWith(".md")) continue;
    const m = file.match(/^([a-z]{2}-\d{2})-/);
    if (!m) continue;
    const content = fs.readFileSync(path.join(DRAFTS_DIR, file), "utf8");
    map.set(m[1], parseDraftMarkdown(content));
  }
  return map;
}

function buildCommonDocs() {
  return [
    {
      id: "kb-common-13-vua-nguyen",
      tier: 1,
      siteId: "common",
      title: "13 đời vua triều Nguyễn (1802–1945) và lăng tẩm tiêu biểu",
      visualClues: ["niên hiệu triều Nguyễn", "bia lăng", "thế thứ vua Nguyễn"],
      facts:
        "Triều Nguyễn gồm 13 vị hoàng đế trị vì từ 1802 đến 1945 tại kinh đô Huế: (1) Gia Long (1802–1820, Thiên Thọ Lăng), (2) Minh Mạng (1820–1841, Hiếu Lăng), (3) Thiệu Trị (1841–1847, Xương Lăng), (4) Tự Đức (1847–1883, Khiêm Lăng), (5) Dục Đức (1883, An Lăng), (6) Hiệp Hòa (1883), (7) Kiến Phúc (1883–1884), (8) Hàm Nghi (1884–1885), (9) Đồng Khánh (1885–1889, Tư Lăng), (10) Thành Thái (1889–1907, An Lăng), (11) Duy Tân (1907–1916, An Lăng), (12) Khải Định (1916–1925, Ứng Lăng), (13) Bảo Đại (1926–1945). Ba vị vua yêu nước bị Pháp lưu đày là Hàm Nghi, Thành Thái và Duy Tân.",
      avoidErrors: [
        "Vua Đồng Khánh mất năm 1889, không phải người lập phủ An Định năm 1902.",
        "Triều Nguyễn có 13 đời vua nhưng chỉ có 7 khu lăng tẩm chính thức tại Huế.",
      ],
      sources: [{ label: "Trung tâm Bảo tồn Di tích Cố đô Huế" }],
    },
    {
      id: "kb-common-bao-vat-quoc-gia",
      tier: 1,
      siteId: "common",
      title: "Các Bảo vật quốc gia tiêu biểu thời Nguyễn tại Huế",
      visualClues: [
        "Cửu Vị Thần Công",
        "Cửu Đỉnh",
        "Ngai vua triều Nguyễn",
        "Đại Hồng Chung",
        "Chuông Ngọ Môn",
        "tượng rồng thời Thiệu Trị",
      ],
      facts:
        "Quần thể di tích Cố đô Huế và Bảo tàng Cổ vật Cung đình Huế lưu giữ nhiều Bảo vật quốc gia: Cửu Vị Thần Công (đúc 1803–1804, đặt gần Kỳ Đài), Cửu Đỉnh trước sân Thế Miếu (đúc 1835–1837, đồng thời là Di sản Tư liệu Thế giới khu vực châu Á – Thái Bình Dương), Ngai vua triều Nguyễn tại Điện Thái Hòa, Đại Hồng Chung chùa Thiên Mụ (đúc năm 1710 thời chúa Nguyễn Phúc Chu), và nhóm hiện vật công nhận đợt cuối 2024 gồm Chuông Ngọ Môn thời Minh Mạng, Cặp tượng rồng thời Thiệu Trị, Phù điêu thời Minh Mạng và Ngai Hoàng đế Duy Tân.",
      sources: [
        { label: "Cục Di sản văn hóa (dsvh.gov.vn)" },
        { label: "Trung tâm Bảo tồn Di tích Cố đô Huế" },
      ],
    },
    {
      id: "kb-common-thuat-ngu-kien-truc",
      tier: 1,
      siteId: "common",
      title: "Thuật ngữ kiến trúc & mỹ thuật cung đình Huế cốt lõi",
      visualClues: [
        "trùng thiềm điệp ốc",
        "nhất thi nhất họa",
        "pháp lam",
        "khảm sành sứ",
        "ngói lưu ly",
        "bình phong",
      ],
      facts:
        "Trùng thiềm điệp ốc: hai nếp nhà nối liền mái chồng lên nhau (điển hình ở Điện Thái Hòa, Điện Long An). Nhất thi nhất họa: bố cục một ô thơ chữ Hán xen kẽ một ô tranh trang trí trên liên ba, cổ diêm (Di sản Tư liệu Thế giới). Pháp lam Huế: đồ đồng tráng men nhiều màu nung nhiệt cao. Khảm sành sứ & thủy tinh màu: nghệ thuật cắt ghép mảnh sứ tạo phù điêu nổi rực rỡ, đạt đỉnh cao thời Khải Định (Lăng Khải Định, Cung An Định). Ngói hoàng lưu ly (màu vàng) dùng cho công trình nhà vua, thanh lưu ly (xanh lục) cho hoàng tộc và các công trình phụ.",
      sources: [
        { label: "Hồ sơ thuyết minh nội bộ Sổ Ấn Kinh Kỳ (ar-01..ar-12)" },
      ],
    },
  ];
}

function main() {
  fs.mkdirSync(BUILT_DIR, { recursive: true });
  const data = JSON.parse(fs.readFileSync(STATIONS_PATH, "utf8"));
  const drafts = loadDraftMap();

  const bundles = new Map();
  const ensureBundle = (siteId, name) => {
    if (!bundles.has(siteId)) {
      bundles.set(siteId, {
        siteId,
        name,
        builtAt: new Date().toISOString(),
        docs: [],
      });
    }
    return bundles.get(siteId);
  };

  ensureBundle("common", "Kiến thức nền Cố đô Huế").docs.push(
    ...buildCommonDocs(),
  );

  const groups = [
    ...data.historicalSites,
    ...Object.values(data.extraCategories),
  ];

  let tier1Count = 0;
  for (const group of groups) {
    const bundle = ensureBundle(group.id, group.name);
    for (const item of group.items) {
      const draft = drafts.get(item.id);
      const factsParts = [item.decode?.trim()].filter(Boolean);
      if (draft?.story && draft.story.length > 80) {
        factsParts.push(draft.story);
      }
      const visualClues = [item.subtitle, item.placeTag]
        .map((v) => (v ? String(v).trim() : ""))
        .filter(Boolean);

      bundle.docs.push({
        id: `kb-${item.id}`,
        tier: 1,
        siteId: group.id,
        stationId: item.id,
        title: item.title,
        visualClues,
        facts: factsParts.join("\n\n"),
        safeSummary: `${item.title}${item.subtitle ? ` (${item.subtitle})` : ""} thuộc ${group.name}. Trạm này đang mở trong trò chơi Bingo nên tạm ẩn chi tiết đáp án quan sát.`,
        ...(draft?.avoidErrors?.length ? { avoidErrors: draft.avoidErrors } : {}),
        sources: normalizeSources(item.sources),
      });
      tier1Count++;
    }
  }

  let tier2Count = 0;
  if (fs.existsSync(RAW_DIR)) {
    for (const file of fs.readdirSync(RAW_DIR).sort()) {
      if (!file.endsWith(".json") || file === "report.json") continue;
      const raw = JSON.parse(fs.readFileSync(path.join(RAW_DIR, file), "utf8"));
      if (!raw.text || raw.text.length < 180) continue;
      const bundle = ensureBundle(raw.siteId || "common", raw.siteId || "common");
      bundle.docs.push({
        id: `kb-${raw.id}`,
        tier: 2,
        siteId: raw.siteId || "common",
        title: raw.title,
        visualClues: [],
        facts: raw.text,
        sources: [{ label: raw.sourceLabel, url: raw.url }],
      });
      tier2Count++;
    }
  }

  const manifestSites = [];
  for (const [siteId, bundle] of bundles.entries()) {
    const outPath = path.join(BUILT_DIR, `${siteId}.json`);
    const json = JSON.stringify(bundle, null, 2) + "\n";
    fs.writeFileSync(outPath, json);
    const bytes = Buffer.byteLength(json, "utf8");
    const estTokens = Math.ceil(json.length / 3.2);
    manifestSites.push({
      siteId,
      name: bundle.name,
      totalDocs: bundle.docs.length,
      tier1: bundle.docs.filter((d) => d.tier === 1).length,
      tier2: bundle.docs.filter((d) => d.tier === 2).length,
      bytes,
      estTokens,
    });
  }

  const manifest = {
    builtAt: new Date().toISOString(),
    totals: {
      sites: manifestSites.length,
      tier1Stations: tier1Count,
      tier2Crawled: tier2Count,
      totalDocs: manifestSites.reduce((s, x) => s + x.totalDocs, 0),
      totalBytes: manifestSites.reduce((s, x) => s + x.bytes, 0),
    },
    sites: manifestSites,
  };
  fs.writeFileSync(
    path.join(BUILT_DIR, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );

  console.log("Knowledge base built:");
  console.log(
    `  Tier 1 stations: ${tier1Count} | Tier 2 crawled: ${tier2Count} | Total bytes: ${(manifest.totals.totalBytes / 1024).toFixed(1)} KB`,
  );
  for (const s of manifestSites) {
    console.log(
      `  - ${s.siteId.padEnd(16)} docs=${String(s.totalDocs).padStart(2)} (T1:${s.tier1}, T2:${s.tier2})  ${(s.bytes / 1024).toFixed(1).padStart(5)} KB  ~${s.estTokens} tokens`,
    );
  }
}

main();
