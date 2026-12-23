import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const indexPath = path.join(rootDir, "index.html");
const dataPath = path.join(rootDir, "data", "hue-stations.json");

// 1. Validate data/hue-stations.json
assert.ok(fs.existsSync(dataPath), "Missing data/hue-stations.json");
const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
assert.equal(data.historicalSites.length, 5, "Expected 5 historicalSites");
assert.equal(Object.keys(data.extraCategories).length, 3, "Expected 3 extraCategories");

const histItems = data.historicalSites.flatMap((s) => s.items);
const extraItems = Object.values(data.extraCategories).flatMap((c) => c.items);
const jsonAllItems = [...histItems, ...extraItems];
assert.equal(histItems.length, 49, `Expected 49 historical items, got ${histItems.length}`);
assert.equal(extraItems.length, 30, `Expected 30 thematic items, got ${extraItems.length}`);
assert.equal(jsonAllItems.length, 79, `Expected 79 total JSON items, got ${jsonAllItems.length}`);

for (const item of jsonAllItems) {
  assert.ok(typeof item.spot === "string" && item.spot.trim(), `Missing spot on ${item.id}`);
  assert.ok(typeof item.decode === "string" && item.decode.trim(), `Missing decode on ${item.id}`);
  assert.ok(Array.isArray(item.answerKey) && item.answerKey.length >= 2, `Bad answerKey on ${item.id}`);
  for (const pair of item.answerKey) {
    assert.ok(
      Array.isArray(pair) && pair.length === 2 && pair[0].trim() && pair[1].trim(),
      `Invalid answerKey pair on ${item.id}`
    );
  }
  assert.ok("factCheckStatus" in item, `Missing factCheckStatus on ${item.id}`);
  assert.ok(Array.isArray(item.sources), `Missing sources array on ${item.id}`);
}

// 2. Validate index.html static constraints
assert.ok(fs.existsSync(indexPath), "Missing index.html");
const html = fs.readFileSync(indexPath, "utf8");
const scriptMatches = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)];
assert.ok(scriptMatches.length > 0, "No inline <script> found in index.html");
const js = scriptMatches[scriptMatches.length - 1][1];

assert.ok(!/:root\s*\{/.test(html), "Found forbidden :root override in index.html");
assert.ok(!/var\(--vscode-|var\(--app-/.test(html), "Found host CSS variable in index.html");
assert.ok(!/Xem thử trước/.test(html), "Found forbidden preview button label");
assert.ok(!/\(mô phỏng\)/i.test(html), "Found forbidden '(mô phỏng)' label");
assert.ok(!/stampFromSheet/.test(js), "Found leftover stampFromSheet reference");
assert.ok(!/data-quick-stamp/.test(js), "Found leftover data-quick-stamp reference");

const smallFonts = [];
for (const m of html.matchAll(/font-size\s*[:=]\s*["']?([0-9]+(?:\.[0-9]+)?)(?![0-9])/gi)) {
  if (Number(m[1]) < 12) smallFonts.push(m[0]);
}
for (const m of html.matchAll(/text-\[([0-9]+(?:\.[0-9]+)?)px\]/gi)) {
  if (Number(m[1]) < 12) smallFonts.push(m[0]);
}
assert.equal(smallFonts.length, 0, `Found sub-12px font sizes: ${JSON.stringify(smallFonts)}`);

const pvStart = html.indexOf('id="phoneViewport"');
const pvEnd = html.indexOf("<aside", pvStart);
assert.ok(pvStart !== -1 && pvEnd > pvStart, "Missing #phoneViewport / <aside> boundaries");
const pvHtml = html.slice(pvStart, pvEnd);
for (const pat of [/hue-mono/, /font-mono/, /\brounded-(?:lg|xl|2xl|3xl|full)\b/, /dấu chân thỏ/i, /\bpaw\b/i]) {
  assert.ok(!pat.test(pvHtml), `Banned mobile pattern in #phoneViewport: ${pat}`);
  assert.ok(!pat.test(js), `Banned mobile pattern in inline JS: ${pat}`);
}

const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
for (const m of js.matchAll(/getElementById\("([^"]+)"\)/g)) {
  assert.ok(htmlIds.has(m[1]), `Missing element ID referenced in JS: ${m[1]}`);
}

// 3. Runtime assertions for the 2-player compare -> seal / fail-lock Bingo flow
const DYNAMIC_SHEET_IDS = new Set([
  "btnCloseSheet",
  "sheetObsInput",
  "btnSaveEditedNote",
  "btnCancelEditNote",
  "btnEditNote",
  "btnRetryQuiz",
  "btnTogglePhoto",
  "btnNextStop"
]);

const elements = new Map();

class FakeEl {
  constructor(id = "") {
    this.id = id;
    this._innerHTML = "";
    this.textContent = "";
    this.value = "";
    this.scrollTop = 0;
    this.style = {};
    this.dataset = {};
    this.listeners = {};
    this._focused = false;
    this.classList = {
      set: new Set(),
      add: (...c) => c.forEach((x) => this.classList.set.add(x)),
      remove: (...c) => c.forEach((x) => this.classList.set.delete(x)),
      toggle: (x, f) =>
        f === undefined
          ? this.classList.set.has(x)
            ? this.classList.set.delete(x)
            : this.classList.set.add(x)
          : f
            ? this.classList.set.add(x)
            : this.classList.set.delete(x),
      contains: (x) => this.classList.set.has(x)
    };
  }
  get innerHTML() {
    return this._innerHTML;
  }
  set innerHTML(v) {
    this._innerHTML = v;
    if (this.id === "sheetContent") {
      for (const did of DYNAMIC_SHEET_IDS) elements.delete(did);
    }
  }
  addEventListener(ev, fn) {
    (this.listeners[ev] = this.listeners[ev] || []).push(fn);
  }
  dispatch(ev, payload = {}) {
    for (const fn of [...(this.listeners[ev] || [])]) {
      fn({ target: this, currentTarget: this, preventDefault() {}, stopPropagation() {}, ...payload });
    }
  }
  focus() {
    this._focused = true;
  }
  setAttribute() {}
  getAttribute() {
    return "";
  }
  querySelectorAll(sel) {
    const attrMatch = sel.match(/^\[([a-z0-9-]+)\]$/i);
    if (!attrMatch) return [];
    const attr = attrMatch[1];
    const re = new RegExp(`${attr}="([^"]+)"`, "g");
    const found = [];
    for (const m of this.innerHTML.matchAll(re)) {
      const btn = new FakeEl();
      const camel = attr.replace(/^data-/, "").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      btn.dataset[camel] = m[1];
      found.push(btn);
    }
    this._lastQueried = this._lastQueried || {};
    this._lastQueried[sel] = found;
    return found;
  }
  querySelector() {
    return null;
  }
}

const getEl = (id) => {
  if (DYNAMIC_SHEET_IDS.has(id)) {
    const sc = elements.get("sheetContent");
    if (!sc || !sc.innerHTML.includes(`id="${id}"`)) return null;
  }
  if (!elements.has(id)) elements.set(id, new FakeEl(id));
  return elements.get(id);
};

const context = {
  console,
  setTimeout: () => 1,
  clearTimeout: () => {},
  document: {
    getElementById: getEl,
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener: () => {}
  },
  window: { addEventListener: () => {} }
};

const instrumented = js.replace(
  /\n\s*\}\)\(\);\s*$/,
  `
  globalThis.__TEST__ = {
    ALL_ITEMS, HISTORICAL_SITES, EXTRA_CATEGORIES, state, getTotals,
    computeGridBingos, getNextSequentialStop, isTileComplete, isTileBothFailed,
    renderHome, renderBoard, renderSeals, openSheet, renderSheetContent, resetDemo
  };
})();
`
);

vm.runInNewContext(instrumented, context);
const T = context.__TEST__;

function clickAction(actionName) {
  const btns = getEl("sheetContent")._lastQueried?.["[data-action]"] || [];
  const target = btns.find((b) => b.dataset.action === actionName);
  assert.ok(target, `Action button "${actionName}" not found in sheet`);
  target.dispatch("click");
}

// Initial state assertions
const totals0 = T.getTotals();
assert.equal(totals0.total, 79);
assert.equal(totals0.done, 25);
assert.equal(totals0.p1, 14);
assert.equal(totals0.p2, 11);
assert.equal(totals0.totalBingos, 6);
assert.equal(totals0.failedBoth, 1);
assert.equal(totals0.p1Failed, 2);
assert.equal(totals0.p2Failed, 1);

const td = T.HISTORICAL_SITES.find((s) => s.id === "tu-duc");
const tdBingo = T.computeGridBingos(td.items, td.cols, td.rows);
assert.equal(tdBingo.failedCount, 1);
assert.equal(tdBingo.blockedLines.length, 3);

const dn = T.HISTORICAL_SITES.find((s) => s.id === "dai-noi");
assert.equal(T.getNextSequentialStop(dn).id, "dn-07");

assert.ok(T.renderSeals().includes("14 ấn · 2 chưa đạt"));
assert.ok(T.renderSeals().includes("11 ấn · 1 chưa đạt"));
assert.ok(T.renderHome().includes("1 ô khóa"));

// Anti-spoiler checks (pending player & rescuing partner)
T.state.activePlayer = "p1";
T.openSheet("dn-08");
assert.ok(!getEl("sheetContent").innerHTML.includes("9 gian chính + 2 chái"));
assert.ok(!getEl("sheetContent").innerHTML.includes("tả chiêu hữu mục"));

T.state.activePlayer = "p2";
T.openSheet("dn-09");
assert.ok(getEl("sheetContent").innerHTML.includes("Lượt cứu ô"));
assert.ok(!getEl("sheetContent").innerHTML.includes("3 tầng mái ngói vàng"));
assert.ok(!getEl("sheetContent").innerHTML.includes("Không tòa nhà nào khác"));

// Pass flow
T.state.activePlayer = "p1";
T.openSheet("dn-08");
clickAction("reveal-answer");
assert.ok(getEl("sheetContent").innerHTML.includes("9 gian chính + 2 chái"));
assert.ok(!getEl("sheetContent").innerHTML.includes("tả chiêu hữu mục"));
clickAction("confirm-pass");
assert.ok(getEl("sheetContent").innerHTML.includes("Đã đóng ấn · Minh"));
assert.ok(getEl("sheetContent").innerHTML.includes("tả chiêu hữu mục"));
assert.equal(T.getTotals().done, 26);

// Single-fail + partner rescue flow
clickAction("reset-tile");
clickAction("reveal-answer");
clickAction("request-fail");
clickAction("confirm-fail");
assert.equal(T.state.entries["dn-08"].playerStatus.p1, "failed");
assert.equal(T.state.entries["dn-08"].stampedBy, null);
clickAction("switch-to-other");
assert.equal(T.state.activePlayer, "p2");
assert.ok(!getEl("sheetContent").innerHTML.includes("9 gian chính + 2 chái"));
clickAction("reveal-answer");
clickAction("confirm-pass");
assert.equal(T.state.entries["dn-08"].stampedBy, "p2");
assert.equal(T.isTileComplete(T.state.entries["dn-08"]), true);

// Both-fail Bingo line lock flow
T.state.activePlayer = "p1";
T.openSheet("dn-07");
clickAction("reveal-answer");
clickAction("confirm-pass");

T.state.activePlayer = "p2";
T.openSheet("dn-08");
clickAction("reset-tile");
T.state.activePlayer = "p1";
T.renderSheetContent("dn-08");
clickAction("reveal-answer");
clickAction("request-fail");
clickAction("confirm-fail");
clickAction("switch-to-other");
clickAction("reveal-answer");
clickAction("request-fail");
clickAction("confirm-fail");

assert.equal(T.isTileBothFailed(T.state.entries["dn-08"]), true);
const dnBingo = T.computeGridBingos(dn.items, dn.cols, dn.rows);
assert.equal(dnBingo.lines.length, 1);
assert.ok(dnBingo.blockedLines.some((l) => l.label === "Hàng 2"));
assert.ok(dnBingo.blockedLines.some((l) => l.label === "Cột 4"));
assert.equal(T.getNextSequentialStop(dn).id, "dn-09");

console.log(
  `VERIFY OK: ${jsonAllItems.length} JSON items | ${totals0.done}/${totals0.total} initial seals | ${totals0.totalBingos} Bingos | ${totals0.failedBoth} locked tile | anti-spoiler + rescue + both-fail lock passed`
);
