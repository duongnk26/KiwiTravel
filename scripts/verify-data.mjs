import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function read(relative) {
  return readFileSync(new URL("../" + relative, import.meta.url), "utf8");
}
export const data = JSON.parse(read("data/hue-stations.json"));
export const demo = JSON.parse(read("fixtures/demo-progress.json"));

const layout = [
  ["dai-noi","dn",4,4], ["minh-mang","mm",3,3], ["tu-duc","td",3,3],
  ["khai-dinh","kd",3,3], ["thien-mu","tm",2,3],
  ["an-dinh","ad",2,3], ["quoc-hoc","qh",2,3], ["bao-tang-co-vat","bt",2,3],
  ["architecture","ar",3,4], ["cuisine","cu",3,4], ["lifestyle","ls",2,3]
];
const filled = value => typeof value === "string" && !!value.trim();
export function validate(d, progress) {
  assert.equal(d.historicalSites.length, 8);
  assert.deepEqual(Object.keys(d.extraCategories), layout.slice(8).map(([id]) => id));
  assert.equal(d.characters.length, 4);
  assert.equal(new Set(d.characters.map(c => c.id)).size, 4);
  assert.match(d.meta.version, /^\d+\.\d+\.\d+$/);
  const ids = new Set();
  let legends = 0;
  const groups = [...d.historicalSites, ...Object.values(d.extraCategories)];
  for (const [index, board] of groups.entries()) {
    const [key, prefix, cols, rows] = layout[index];
    assert.deepEqual([board.id, board.cols, board.rows, board.items.length], [key, cols, rows, cols*rows]);
    for (const [n, item] of board.items.entries()) {
      const {id, answerKey, sources} = item;
      assert.equal(id, prefix + "-" + String(n+1).padStart(2,"0"));
      assert.equal(item.order, n+1, id);
      ids.add(id);
      assert.ok(!("initial" in item) && progress[id]?.playerStatus, id);
      assert.ok([item.title,item.spot,item.decode].every(filled), id);
      assert.ok(Array.isArray(answerKey) && answerKey.length >= 2 &&
        answerKey.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(filled)), id);
      assert.ok(Array.isArray(sources) && sources.length && sources.every(filled), id);
      assert.equal(item.factCheckStatus, "verified", id);
      assert.ok(!item.factCheckTodo, id);
      assert.ok(["giai_thoai","su_kien"].includes(item.infoType), id);
      if (item.infoType === "giai_thoai") {
        assert.ok(item.decode.includes("[Giai thoại]"), id);
        legends++;
      }
      if (key === "cuisine") assert.ok(d.cuisineFilters.some(f => f.id === item.subTag), id);
    }
  }
  assert.equal(legends, 7);
  assert.deepEqual(new Set(Object.keys(progress)), ids);
  assert.deepEqual(d.meta.counts, { totalItems:97, historicalSites:8, historicalItems:67,
    extraCategories:3, extraItems:30, flaggedTodos:0, verifiedItems:97 });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  validate(data, demo);
  for (const corrupt of [
    items => items.pop(), items => items[0].id = items[1].id,
    items => items[0].sources = [], items => items[0].factCheckStatus = "needs_verification"
  ]) {
    const copy = structuredClone(data);
    corrupt(copy.historicalSites[0].items);
    assert.throws(() => validate(copy, demo), assert.AssertionError);
  }
  console.log("PASS data · 97 verified · 11 boards · 7 legends");
}
