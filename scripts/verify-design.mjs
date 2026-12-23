import assert from "node:assert/strict";
import { read } from "./verify-data.mjs";

const html = read("index.html");
const js = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].at(-1)[1];

const palette = {
  nen:"#F3F6F7", the:"#FFFFFF", vien:"#D5DEE3", muc:"#14283A", "muc-phu":"#52606D",
  lam:"#2B5C94", "lam-nhat":"#E3ECF6", "do-son":"#B8332B", "do-nhat":"#F9E5E2",
  khoa:"#E4E8EA", "khoa-chu":"#8A949C"
};
const roots = [...html.matchAll(/:root\s*\{([^}]+)}/g)];
assert.equal(roots.length, 1);
const tokens = [...roots[0][1].matchAll(/--([a-z-]+):\s*(#[a-f0-9]{6});/gi)];
assert.equal(tokens.length, 11);
assert.deepEqual(Object.fromEntries(tokens.map(([,key,val]) => [key,val])), palette);
for (const key of ["Source+Serif+4","Be+Vietnam+Pro","subset=vietnamese",'"-9deg" : "7deg"', "var(--do-son)", "var(--lam)"])
  assert.ok(html.includes(key), key);
for (const name of [".bingo-cell", ".seal-frame-subtle"]) {
  const css = html.split("\n    " + name + " {")[1].split("}")[0];
  assert.ok(css.includes("border-radius: 6px") && css.includes("border: 2px solid var(--vien)"));
}
for (const [,height] of html.matchAll(/line-height:\s*([.0-9]+)/g)) assert.ok(+height >= 1.4);
assert.doesNotMatch(html, /box-shadow:|background(?:-color)?:\s*#|bg-(amber|yellow)-/);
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

for (const [selector, declarations] of Object.entries({
  "bingo-cell-p1": ["background-color: var(--do-nhat)", "border-color: var(--do-son)"],
  "bingo-cell-p2": ["background-color: var(--lam-nhat)", "border-color: var(--lam)"],
  "bingo-cell-next": ["border: 3px solid var(--lam)"],
  "bingo-cell-locked": ["repeating-linear-gradient", "var(--khoa-chu)"],
  "bingo-row-win": ["border: 3px solid var(--muc)"]
})) {
  const rule = html.split("." + selector + " {")[1].split("}")[0];
  for (const declaration of declarations) assert.ok(rule.includes(declaration), selector);
}
console.log("PASS design · 11 tokens · typography · layout");
