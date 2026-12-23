import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const indexPath = path.join(rootDir, "index.html");
const outPath = path.join(rootDir, "data", "hue-stations.json");

const FLAG_TODOS = {
  "mm-09":
    "Kiểm chứng lại ngày giỗ vua Minh Mạng (28 tháng Chạp âm lịch / 20-01-1841 dương lịch; bản nháp đang ghi nhầm 20/8 âm lịch) và lệ mở cửa Bửu Thành.",
  "dn-03":
    "Kiểm chứng cấu tạo 2 cổng/trụ đồng pháp lam ở hai đầu cầu Trung Đạo theo hiện trạng trùng tu mới nhất.",
  "dn-04":
    "Kiểm chứng cách xếp 2 hàng bia phẩm quan (Chánh/Tòng Nhất đến Cửu phẩm) hai bên sân Đại Triều Nghi.",
  "td-09":
    "Tách nhãn rõ phần truyền thuyết dân gian (Giai thoại) về nơi an táng vua Tự Đức khỏi phần sử liệu chính thống."
};

const html = fs.readFileSync(indexPath, "utf8");
const scriptMatches = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)];
assert.ok(scriptMatches.length > 0, "No inline <script> found in index.html");
const inlineJs = scriptMatches[scriptMatches.length - 1][1];

// Minimal DOM stub so the inline script evaluates cleanly without a browser
const makeFakeEl = () => ({
  innerHTML: "",
  textContent: "",
  value: "",
  scrollTop: 0,
  style: {},
  dataset: {},
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  addEventListener() {},
  querySelectorAll: () => [],
  querySelector: () => null,
  focus() {},
  setAttribute() {},
  getAttribute: () => ""
});

const context = {
  console,
  setTimeout: () => 1,
  clearTimeout: () => {},
  document: {
    getElementById: () => makeFakeEl(),
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener: () => {}
  },
  window: { addEventListener: () => {} }
};

const instrumented = inlineJs.replace(
  /\n\s*\}\)\(\);\s*$/,
  `
  globalThis.__DATA__ = {
    CHARACTERS,
    HISTORICAL_SITES,
    EXTRA_CATEGORIES,
    CUISINE_FILTERS,
    DICTIONARY_TABS
  };
})();
`
);

vm.runInNewContext(instrumented, context);
const extracted = context.__DATA__;
assert.ok(extracted, "Failed to extract dataset constants from index.html");

function enrichItem(item) {
  assert.ok(
    Array.isArray(item.answerKey) && item.answerKey.length >= 2,
    `Item ${item.id} must have at least 2 answerKey pairs`
  );
  return {
    ...item,
    factCheckStatus: "needs_verification",
    sources: [],
    factCheckTodo: FLAG_TODOS[item.id] || ""
  };
}

const historicalSites = extracted.HISTORICAL_SITES.map((site) => ({
  ...site,
  items: site.items.map(enrichItem)
}));

const extraCategories = Object.fromEntries(
  Object.entries(extracted.EXTRA_CATEGORIES).map(([key, cat]) => [
    key,
    {
      ...cat,
      items: cat.items.map(enrichItem)
    }
  ])
);

const histCount = historicalSites.reduce((sum, s) => sum + s.items.length, 0);
const extraCount = Object.values(extraCategories).reduce((sum, c) => sum + c.items.length, 0);
const totalCount = histCount + extraCount;

assert.equal(historicalSites.length, 5, "Expected 5 historical sites");
assert.equal(histCount, 49, `Expected 49 historical items, got ${histCount}`);
assert.equal(Object.keys(extraCategories).length, 3, "Expected 3 extra categories");
assert.equal(extraCount, 30, `Expected 30 thematic items, got ${extraCount}`);
assert.equal(totalCount, 79, `Expected 79 total items, got ${totalCount}`);

const payload = {
  meta: {
    name: "Sổ Ấn Kinh Kỳ — Huế Travel Bingo",
    tripProfile: "4N3Đ · 2 người (lịch sử, kiến trúc, ẩm thực, nhịp sống)",
    version: "0.3.0",
    factCheckNote:
      "Dữ liệu hiện là bản nháp phục vụ dựng giao diện (factCheckStatus: needs_verification). Hãy dùng skill .agents/skills/hue-fact-check để đối chiếu nguồn sử liệu chính thống trước khi sử dụng thực địa.",
    counts: {
      totalItems: totalCount,
      historicalSites: historicalSites.length,
      historicalItems: histCount,
      extraCategories: Object.keys(extraCategories).length,
      extraItems: extraCount,
      flaggedTodos: Object.keys(FLAG_TODOS).length
    }
  },
  characters: extracted.CHARACTERS,
  historicalSites,
  extraCategories,
  cuisineFilters: extracted.CUISINE_FILTERS,
  dictionaryTabs: extracted.DICTIONARY_TABS
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

console.log(
  `EXTRACT OK: ${totalCount} items (${histCount} historical across ${historicalSites.length} sites + ${extraCount} thematic across ${Object.keys(extraCategories).length} categories) -> data/hue-stations.json`
);
