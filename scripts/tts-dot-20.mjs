import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { prepare, portfolio } from "./tts.mjs";

const base = "docs/thuyet-minh/";
const dir = base + "dot-20/";
const sites = prepare(JSON.parse(readFileSync(base + "tts.json", "utf8")));
const all = portfolio();
for (const result of [sites, all]) {
  assert.deepEqual(result.issues, []);
  assert(result.withinLimit);
}
const files = {
  "49/tts_scripts.csv": sites.scripts,
  "49/pronunciation.csv": sites.dictionary,
  "79/tts_scripts.csv": all.scripts,
  "79/pronunciation.csv": all.dictionary,
  "phien-ban.md": all.audit.replaceAll("../../ban-nhap/", "../ban-nhap/"),
};
const hash = (text) => createHash("sha256").update(text).digest("hex");
const manifest = Object.entries(files)
  .map(([name, text]) => hash(text) + "  " + name + "\n")
  .join("");
for (const [name, text] of Object.entries(files)) {
  assert.equal(
    hash(readFileSync(dir + name)),
    hash(text),
    name + " khác bản tạo từ nguồn hiện tại",
  );
}
assert.equal(
  readFileSync(dir + "SHA256SUMS", "utf8"),
  manifest,
  "Bản hiện tại khác mốc Đợt 20",
);
console.log("Đợt 20 · Khớp kịch bản, từ điển và phiên bản 49/79 trạm.");
