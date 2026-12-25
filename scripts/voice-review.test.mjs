import { manifest } from "./voice-manifest.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { inventory, reviewServer } from "./voice-review.mjs";
import { productionCatalog, retakes } from "./voice.mjs";
const hash = (x) => createHash("sha256").update(x).digest("hex");
test("review separates retakes, protects private files and persists notes", async (t) => {
  const root = fs.mkdtempSync(join(os.tmpdir(), "review-"));
  const server = reviewServer(root);
  t.after(() => {
    server.close();
    fs.rmSync(root, { recursive: true, force: true });
  });
  function fixture(r, prefix) {
    const file = join(root, prefix, r.file);
    fs.mkdirSync(dirname(file), { recursive: true });
    fs.writeFileSync(file, prefix);
    fs.writeFileSync(
      file + ".json",
      JSON.stringify({
        jobId: "private",
        metrics: { seconds: 60 },
        sha256: hash(prefix),
        fingerprint: hash(
          JSON.stringify({
            text: r.text,
            voiceId: "dieu-ly",
            engine: "v4",
            speed: 1,
          }),
        ),
      }),
    );
  }
  fixture(
    productionCatalog().find((r) => r.id === "dn-06"),
    ".",
  );
  fixture(
    retakes().find((r) => r.id === "dn-06"),
    "take2",
  );
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port;
  const get = (path, options) => fetch(origin + path, options);
  const rows = await (await get("/tracks")).json();
  assert.equal(rows.length, 79);
  assert.ok(!JSON.stringify(rows).includes("private"));
  const [second, first] = rows.find((r) => r.id === "dn-06").takes;
  assert.equal(second.status, "Đã tạo lại");
  assert.equal(first.status, "Cần sửa");
  assert.notEqual(second.text, first.text);
  const url = "/mp3/" + second.key;
  assert.equal((await get("/.env.local")).status, 404);
  assert.equal((await get(url + ".json")).status, 404);
  assert.equal(
    await (await get(url, { headers: { range: "bytes=1-2" } })).text(),
    "ak",
  );
  const pending = manifest(root);
  assert.equal(pending.length, 79);
  assert.equal(pending.filter((t) => t.status === "missing").length, 78);
  assert.ok(pending.every((t) => t.audioUrl === null));
  assert.equal(
    pending.find((t) => t.stationId === "dn-06").status,
    "retake_pending",
  );
  const save = {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Đạt", notes: "[00:12] ổn" }),
  };
  assert.equal((await get(url, save)).status, 200);
  assert.equal((await get(url, save)).status, 409);
  const takes = inventory(root, new Map()).find((r) => r.id === "dn-06").takes;
  assert.equal(takes[0].notes, "[00:12] ổn");
  assert.deepEqual(takes[1], first);
  assert.throws(() => manifest(root, true), /đã cũ/);
  const approved = manifest(root).find((t) => t.stationId === "dn-06");
  assert.equal(approved.version, 2);
  assert.equal(approved.status, "approved");
  const mp3 = join(root, "release", approved.audioUrl);
  assert.equal(fs.readFileSync(mp3, "utf8"), "take2");
  manifest(root, true);
  fs.writeFileSync(mp3, "wrong");
  assert.throws(() => manifest(root, true), /Sai MP3/);
});
