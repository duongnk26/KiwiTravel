import { test } from "node:test";
import assert from "node:assert/strict";
import { portfolio, prepare, stations, problems, csv } from "./tts.mjs";
const sample = () =>
  stations.map(({ id }) => ({
    station_id: id,
    script_tts: "Huế.\n\nHuế.",
    terms: ["Huế"],
    review: { by: "Test", date: "2026-12-24", version: "v1" },
  }));
test("TTS punctuation, breaks, units and sentence length", () => {
  for (const bad of [
    "[ừm]",
    "“Tên”",
    "(tên)",
    "'",
    '"',
    "–",
    "—",
    "&",
    "/",
    "→",
    "m²",
    "ha",
    "km",
    "1803",
    "TP.",
    "a-b",
    "từ ".repeat(26),
  ])
    assert.ok(problems(bad + ".\n\nHết.").length, bad);
  assert.ok(problems("Một câu.").length);
  assert.deepEqual(
    problems("từ ".repeat(25) + ".\n\nMột héc-ta, hai ki-lô-mét."),
    [],
  );
});
test("67 unique reviewed scripts in map order, CSV escaping and shared dictionary", () => {
  for (const id of ["ad-01", "qh-01", "bt-01"]) {
    assert.ok(stations.some((s) => s.id === id), id);
  }
  const r = prepare(sample().reverse());
  assert.ok(r.ok);
  assert.ok(r.scripts.indexOf("dn-10") < r.scripts.indexOf("dn-08"));
  for (const id of ["ad-01", "qh-01", "bt-01"]) {
    assert.match(r.scripts, new RegExp(`"${id}"`));
  }
  assert.equal(r.dictionary.trim().split("\r\n").length, 2);
  assert.equal(csv([['a"b', "c,\nd"]]), '"a""b","c,\nd"\r\n');
  assert.ok(!prepare(sample().slice(1)).ok);
  const list = sample();
  list[0].review = null;
  assert.ok(!prepare(list).ok);
  assert.throws(() => prepare([...list, list[0]]));
  assert.throws(() => prepare([{ station_id: "ar-01" }]));
});
test("strict token limit using NFC and LF", () => {
  const list = sample();
  list[0].script_tts =
    "Huế.\r\n\r\n".normalize("NFD") + "a".repeat(125000 - 66 * 10 - 6);
  assert.match(prepare(list).report, /est_tokens 150000 /);
  assert.ok(!prepare(list).ok);
  list[0].script_tts = list[0].script_tts.slice(0, -1);
  assert.ok(prepare(list).ok);
});

test("review notes stay out of production scripts", () => {
  const list = sample();
  list[0].review = null;
  const r = prepare(list);
  assert.equal(r.preview.match(/^## /gm).length, 67);
  assert.match(r.preview, /Chưa duyệt/);
  assert.match(r.preview, /> Huế/);
  assert.doesNotMatch(r.markdown + r.scripts, /Chưa duyệt|> Huế/);
  assert.ok(r.preview.endsWith("Tổng est_tokens 804\n"));
});

test("97 drafts match versioned dossiers, routes and pronunciation entries", () => {
  const all = portfolio();
  assert.deepEqual(all.issues, []);
  assert.ok(all.withinLimit);
  assert.equal(all.preview.match(/^## /gm).length, 97);
  assert.equal(all.audit.match(/\]\(\.\.\/\.\.\/ban-nhap\//g).length, 97);
  assert.match(all.scripts, /"audio\/an-dinh\/ad-01-cong-chinh\.mp3"/);
  assert.match(all.scripts, /"audio\/quoc-hoc\/qh-01-bia-quoc-hoc\.mp3"/);
  assert.match(all.scripts, /"audio\/bao-tang-co-vat\/bt-01-dien-long-an\.mp3"/);
  assert.match(all.scripts, /"audio\/architecture\/ar-01-rong-nam-mong.mp3"/);
  assert.equal(all.scripts.match(/^"TOTAL"/gm).length, 1);
  assert.match(all.dictionary, /"Austin","tm-05"/);
});

test("pronunciation requires a complete phrase with matching case", () => {
  const list = sample();
  list[0].terms = ["Hương"];
  for (const word of ["hương", "Thương", "Hươngx"]) {
    list[0].script_tts = word + ".\n\nHuế.";
    assert.equal(prepare(list).issues.length, 1);
  }
  list[0].script_tts = "Chị Hương.\n\nHuế.";
  assert.ok(prepare(list).ok);
});
