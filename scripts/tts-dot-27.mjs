import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { prepare, portfolio } from "./tts.mjs";

const base = "docs/thuyet-minh/";
const dir = base + "dot-27/";
const oldDir = base + "dot-20/";
const sites = prepare(JSON.parse(readFileSync(base + "tts.json", "utf8")));
const all = portfolio();
for (const result of [sites, all]) {
  assert.deepEqual(result.issues, []);
  assert(result.withinLimit);
}
const files = {
  "67/tts_scripts.csv": sites.scripts,
  "67/pronunciation.csv": sites.dictionary,
  "97/tts_scripts.csv": all.scripts,
  "97/pronunciation.csv": all.dictionary,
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
  "Bản hiện tại khác mốc Đợt 27",
);
const parseRows = (csv) =>
  [
    ...csv.matchAll(
      /^"([^"]+)","([^"]+)","([^"]+)","(audio\/[a-z0-9-]+\/[a-z0-9-]+\.mp3)","([^"]+)","(\d+)","[^"]+"\r?$/gm,
    ),
  ].map(([, site, id, title, file, text, n]) => {
    assert.equal(text.length, Number(n), id);
    return { site, id, title, file, text };
  });
const legacyRows = parseRows(readFileSync(oldDir + "79/tts_scripts.csv", "utf8"));
const currentRows = parseRows(readFileSync(dir + "97/tts_scripts.csv", "utf8"));
const byId = new Map(currentRows.map((row) => [row.id, row]));
assert.equal(legacyRows.length, 79);
assert.equal(currentRows.length, 97);
for (const old of legacyRows) {
  const cur = byId.get(old.id);
  assert.ok(cur, "Thiếu trạm cũ " + old.id);
  assert.equal(cur.file, old.file, "Khác audio_file " + old.id);
  assert.equal(cur.text, old.text, "Khác script_tts " + old.id);
}
console.log(
  "Đợt 27 · Khớp kịch bản, từ điển, phiên bản 67/97 trạm và giữ nguyên 79/79 trạm Đợt 20.",
);
