import vm from "node:vm";
import assert from "node:assert/strict";
import { read } from "./verify-data.mjs";

const html = read("index.html");
const js = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].at(-1)[1];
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
      if (attr === "data-rate-slot") {
        btn.dataset.rateStar = this.innerHTML.slice(m.index).match(/data-rate-star="(\d)"/)[1];
      }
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

const before = JSON.stringify(T.state.entries);
// Check each pending viewer, including completed tiles owned by the partner.
for (const { item } of T.ALL_ITEMS) {
  for (const player of ["p1","p2"]) {
    if (T.state.entries[item.id].playerStatus[player] !== "pending") continue;
    T.state.activePlayer = player;
    T.openSheet(item.id);
    assert.doesNotMatch(getEl("sheetContent").innerHTML,
      /Đáp án chuẩn tại hiện trường|Giải mã câu chuyện/, item.id);
  }
}
T.resetDemo();
const item = dn.items[7];
item.answerKey[0][1] = "ANSWER_MARKER";
item.decode = "DECODE_MARKER";
const sheet = () => getEl("sheetContent").innerHTML;
function checkHidden() {
  assert.doesNotMatch(sheet(), /ANSWER_MARKER|DECODE_MARKER|Đáp án chuẩn tại hiện trường|Giải mã câu chuyện/);
}
// Anti-spoiler checks (pending player & rescuing partner)
T.state.activePlayer = "p1";
T.openSheet("dn-08");
assert.ok(!getEl("sheetContent").innerHTML.includes("ANSWER_MARKER"));
assert.ok(!getEl("sheetContent").innerHTML.includes("DECODE_MARKER"));

T.state.activePlayer = "p2";
T.openSheet("dn-09");
assert.ok(getEl("sheetContent").innerHTML.includes("Lượt cứu ô"));
checkHidden();


// Pass flow
T.state.activePlayer = "p1";
T.openSheet("dn-08");
clickAction("reveal-answer");
assert.ok(getEl("sheetContent").innerHTML.includes("ANSWER_MARKER"));
assert.ok(!getEl("sheetContent").innerHTML.includes("DECODE_MARKER"));
clickAction("confirm-pass");
assert.ok(getEl("sheetContent").innerHTML.includes("Đã đóng ấn · Minh"));
assert.ok(getEl("sheetContent").innerHTML.includes("DECODE_MARKER"));
assert.equal(T.getTotals().done, 26);

T.state.activePlayer = "p2";
T.openSheet("dn-08");
checkHidden();
assert.match(sheet(), /Đã đóng ấn · Minh/);
T.state.activePlayer = "p1";
T.openSheet("dn-08");

// Single-fail + partner rescue flow
clickAction("reset-tile");
clickAction("reveal-answer");
clickAction("request-fail");
assert.ok(T.state.pendingFailConfirm);
assert.equal(T.state.entries["dn-08"].playerStatus.p1, "reviewing");
clickAction("cancel-fail");
assert.equal(T.state.pendingFailConfirm, null);
assert.equal(T.state.entries["dn-08"].playerStatus.p1, "reviewing");
clickAction("request-fail");
clickAction("confirm-fail");
assert.match(sheet(), /DECODE_MARKER/);
assert.equal(T.state.entries["dn-08"].playerStatus.p1, "failed");
assert.equal(T.state.entries["dn-08"].stampedBy, null);
clickAction("switch-to-other");
assert.equal(T.state.activePlayer, "p2");
checkHidden();
assert.ok(!getEl("sheetContent").innerHTML.includes("ANSWER_MARKER"));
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

T.openSheet("cu-01");
T.state.entries["cu-01"].ratings = {};
function rate(slot, stars) {
  const buttons = getEl("sheetContent")._lastQueried["[data-rate-slot]"];
  buttons.find(b => b.dataset.rateSlot === slot && +b.dataset.rateStar === stars).dispatch("click");
}
rate("p1", 4);
rate("p2", 2);
assert.deepEqual({...T.state.entries["cu-01"].ratings}, {p1:4,p2:2});
T.resetDemo();
assert.equal(JSON.stringify(T.state.entries), before);

let total = 0;
for (const board of [...T.HISTORICAL_SITES,...Object.values(T.EXTRA_CATEGORIES)]) {
  const {items,cols,rows} = board;
  const bingo = () => T.computeGridBingos(items,cols,rows);
  for (const i of items) {
    T.state.entries[i.id].stampedBy = "p1";
    T.state.entries[i.id].playerStatus = {p1:"passed",p2:"pending"};
  }
  const expected = {"4x4":10,"3x3":8,"2x3":5,"3x4":7}[cols+"x"+rows];
  assert.equal(bingo().lines.length,expected);
  total += expected;
  const first = T.state.entries[items[0].id];
  first.stampedBy = null;
  first.playerStatus = {p1:"failed",p2:"pending"};
  assert.equal(T.getNextSequentialStop(board).id,items[0].id);
  first.playerStatus.p2 = "failed";
  const blocked = cols === rows ? 3 : 2;
  assert.equal(bingo().blockedLines.length,blocked);
  assert.equal(bingo().lines.length,expected-blocked);
}
assert.equal(total,58);
console.log("PASS gameplay · G01–G15 · 58 lines");
