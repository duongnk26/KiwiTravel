import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { read } from "./verify-data.mjs";

const manifest = JSON.parse(read("manifest.webmanifest"));
assert.equal(manifest.theme_color,"#2B5C94");
assert.equal(manifest.background_color,"#F3F6F7");
assert.equal(manifest.display,"standalone");
const html = read("index.html");
assert.match(html,/rel="manifest" href="\.\/manifest.webmanifest"/);
for (const size of [32,180,192,512]) {
  const src = "./icons/icon-" + size + ".png";
  if (size < 192) assert.ok(html.includes('href="' + src + '"'));
  else assert.ok(manifest.icons.some(i => i.src === src && i.sizes === size+"x"+size && i.type === "image/png"));
  const png = readFileSync(new URL("../" + src, import.meta.url));
  assert.equal(png.toString("hex",0,8),"89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16),size);
  assert.equal(png.readUInt32BE(20),size);
}
console.log("PASS assets · manifest · 4 icons");
