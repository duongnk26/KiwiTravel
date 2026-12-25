// Only publish reviewed recordings listed in recordings.json.
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (path) => readFileSync(path, "utf8");
const recordings = JSON.parse(read("docs/thuyet-minh/recordings.json"));
const catalog = Object.entries({
  "ky-dai": ["dn-01"],
  "ngo-mon": ["dn-02"],
  "thai-hoa": ["dn-05", "dn-06"],
}).map(([id, stationIds]) => {
  const source = read("docs/thuyet-minh/" + id + ".md");
  const title = source.split("\n")[0].slice(2);
  const body = source
    .split("## Lời kể\n")[1]
    .split("\n## Kiểm chứng")[0]
    .trim();
  const chapters = body
    .split(/^### /m)
    .filter(Boolean)
    .map((part, i) => {
      const [heading, ...rest] = part.split("\n");
      return {
        stationId: stationIds[i],
        title: stationIds.length === 1 ? title : heading,
        transcript: stationIds.length === 1 ? part : rest.join("\n").trim(),
        startSec: 0,
      };
    });
  assert.equal(chapters.length, stationIds.length);
  const r = recordings[id];
  const article = { id, stationIds, title, chapters };
  if (!r) return { ...article, recording: null };
  assert(
    Number.isSafeInteger(r.version) &&
      r.version > 0 &&
      Number.isFinite(r.durationSec) &&
      r.durationSec > 0,
  );
  if (chapters.length > 1) {
    assert(
      Number.isFinite(r.chapter2Sec) &&
        r.chapter2Sec > 0 &&
        r.chapter2Sec < r.durationSec,
    );
    chapters[1].startSec = r.chapter2Sec;
  }
  const audioUrl = "/audio/" + id + ".v" + r.version + ".mp3";
  const data = readFileSync("app/public" + audioUrl);
  assert(
    data.length > 1000 &&
      (data.toString("ascii", 0, 3) === "ID3" ||
        (data[0] === 255 && (data[1] & 224) === 224)),
  );
  return {
    ...article,
    recording: {
      version: r.version,
      durationSec: r.durationSec,
      audioUrl,
      sizeBytes: data.length,
    },
  };
});
const out = "data/hue-narrations.json";
const json = JSON.stringify(catalog, null, 2) + "\n";
if (process.argv.includes("--check"))
  assert.equal(read(out), json, "Run node scripts/narrations.mjs");
else writeFileSync(out, json);
