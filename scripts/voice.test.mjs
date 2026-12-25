import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import { productionCatalog, catalog, voiceId, render } from "./voice.mjs";
test("CSV giữ đoạn, bỏ TOTAL và chọn đúng giọng", () => {
  const rows = catalog();
  assert.equal(rows.length, 97);
  assert.equal(
    rows.reduce((n, r) => n + r.text.length, 0),
    81689,
  );
  for (const id of ["ad-01", "qh-01", "bt-01"]) {
    assert.ok(rows.some((r) => r.id === id), id);
  }
  assert.equal(
    rows.find((r) => r.id === "tm-05").text.split("Austin").length,
    3,
  );
  assert.throws(() => voiceId([{ name: "Diệu Linh", id: "wrong" }]));
  assert.equal(voiceId([{ name: "Diệu Ly", id: "abc" }]), "abc");
});
test("Mất kết nối dùng lại khóa, tiếp tục job và bỏ qua file đã tải", async (t) => {
  const root = fs.mkdtempSync(os.tmpdir() + "/voice-");
  const row = catalog()[0];
  const body = { text: row.text };
  const keys = [];
  const old = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = old;
    fs.rmSync(root, { recursive: true, force: true });
  });
  globalThis.fetch = async () => new Response("mock");
  const run = (api) => render(row, body, api, root, () => ({ seconds: 42 }));
  await assert.rejects(
    run(async (p, b, k) => {
      keys.push(k);
      throw Error("timeout");
    }),
  );
  await assert.rejects(
    run(async (p, b, k) => {
      keys.push(k);
      return { jobId: "abc", status: "failed" };
    }),
  );
  assert.ok(keys[0] && keys[0] === keys[1]);
  assert.deepEqual(
    await run(async (p) => {
      assert.equal(p, "tts/abc");
      return { status: "completed", audioUrl: "https://example.org/mock" };
    }),
    { seconds: 42 },
  );
  assert.match(await run(null), /Đã có/);
  await assert.rejects(render(row, {}, null, root));
});

test("Chỉ dùng bản hai cho Nhã nhạc khi sản xuất", () => {
  const frozen = catalog();
  const rows = productionCatalog();
  assert.deepEqual(
    rows.filter((r, i) => r.text !== frozen[i].text).map((r) => r.id),
    ["ls-03"],
  );
  assert.match(rows.find((r) => r.id === "ls-03").text, /^Nhã nhạc gắn liền/);
});

test("Bản hai chỉ thay đoạn đầu của hai bài chờ duyệt", async () => {
  const { retakes } = await import("./voice.mjs");
  const rows = retakes();
  assert.deepEqual(
    rows.map((r) => r.id),
    ["dn-06", "td-05"],
  );
  for (const row of rows) {
    const original = productionCatalog().find((r) => r.id === row.id);
    const paragraphs = (text) => text.split(/\r?\n\r?\n/);
    assert.notEqual(paragraphs(row.text)[0], paragraphs(original.text)[0]);
    assert.deepEqual(
      paragraphs(row.text).slice(1),
      paragraphs(original.text).slice(1),
    );
    assert.ok(paragraphs(row.text).length > 1);
  }
});

import { loudness, classify } from "./voice-signal.mjs";
test("Đo LUFS mono 48 kHz, khoảng nghỉ và chênh mức mở bài", () => {
  const pcm = Buffer.alloc(48000 * 2 * 30);
  assert.equal(loudness(pcm, 48000).lufs, null);
  assert.throws(() => loudness(pcm, 44100), /48 kHz/);
  // Numerical reference: a full-scale 1 kHz sine measures about -3.0 LUFS.
  for (let i = 0; i < pcm.length / 2; i++)
    pcm.writeInt16LE(Math.round(32767 * Math.sin((i * Math.PI) / 24)), i * 2);
  assert.ok(Math.abs(loudness(pcm, 48000).lufs + 3) < 0.05);
  for (let i = pcm.length / 2; i < pcm.length; i += 2)
    pcm.writeInt16LE(pcm.readInt16LE(i) / 2, i);
  assert.ok(Math.abs(loudness(pcm, 48000).introDelta - 6.02) < 0.02);
});
test("Phân biệt cảnh báo kỹ thuật và gợi ý nghe", () => {
  const rows = [
    { lufs: -18, ratio: 1.17 },
    { lufs: -18, ratio: 1.14 },
    { lufs: -21, gap: 2, clips: 1 },
  ];
  assert.equal(classify(rows), -18);
  assert.equal(rows[2].alerts.length, 3);
  for (const r of rows.slice(0, 2)) {
    assert.equal(r.review.length, 1);
    assert.equal(r.alerts.length, 0);
  }
});
