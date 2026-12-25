import fs from "node:fs";
import { join, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { inventory } from "./voice-review.mjs";

const statuses = new Map([
  ["Đạt", "approved"],
  ["Cần sửa", "needs_revision"],
  ["Chờ nghe", "pending"],
  ["Đã tạo lại", "retake_pending"],
]);
const name = "audio-manifest.json";
function verify(dir, json, tracks) {
  if (fs.readFileSync(join(dir, name), "utf8") !== json)
    throw Error("Manifest đã cũ. Chạy npm run voice:manifest");
  const expected = new Set([name]);
  for (const t of tracks) {
    if (!t.audioUrl) continue;
    const path = t.audioUrl.slice(1);
    expected.add(path);
    const data = fs.readFileSync(join(dir, path));
    if (
      data.length !== t.fileSize ||
      createHash("sha256").update(data).digest("hex") !== t.checksum
    )
      throw Error("Sai MP3 " + t.stationId);
  }
  for (const file of fs.readdirSync(dir, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (
      !file.isDirectory() &&
      !expected.has(join(file.parentPath, file.name).slice(dir.length + 1))
    )
      throw Error("Tệp ngoài manifest " + file.name);
  }
}

export function manifest(root = ".voice", check = false) {
  const media = new Map();
  const rows = inventory(root, media);
  const data = JSON.parse(fs.readFileSync("data/hue-stations.json"));
  const ids = new Set(
    [...data.historicalSites, ...Object.values(data.extraCategories)].flatMap(
      (g) => g.items.map((item) => item.id),
    ),
  );
  if (ids.size !== rows.length || rows.some((r) => !ids.has(r.id)))
    throw Error("Danh sách trạm không khớp");
  const sources = new Map();
  const tracks = rows.map(({ id, site, takes }) => {
    const t = takes[0];
    const status = t ? statuses.get(t.status) : "missing";
    if (!status || (t && (!Number.isFinite(t.seconds) || !t.bytes)))
      throw Error("Dữ liệu sai " + id);
    const checksum = t ? t.key.slice(id.length + 1) : null;
    const audioUrl =
      status === "approved"
        ? "/audio/" + site + "/" + id + "-" + checksum + ".mp3"
        : null;
    if (audioUrl) sources.set(audioUrl, media.get("/mp3/" + t.key));
    return {
      stationId: id,
      audioUrl,
      duration: t?.seconds ?? null,
      fileSize: t?.bytes ?? null,
      version: t?.version ?? null,
      checksum,
      status,
    };
  });
  const json = JSON.stringify({ schemaVersion: 1, tracks }, null, 2) + "\n";
  const dir = join(root, "release");
  if (check) verify(dir, json, tracks);
  else {
    const tmp = fs.mkdtempSync(join(root, "stage-"));
    try {
      for (const [url, source] of sources) {
        const target = join(tmp, url);
        fs.mkdirSync(dirname(target), { recursive: true });
        fs.copyFileSync(source, target);
      }
      fs.writeFileSync(join(tmp, name), json);
      verify(tmp, json, tracks);
      const old = dir + ".previous";
      if (fs.existsSync(old))
        throw Error("Kiểm tra " + old + " trước khi chạy lại");
      const replace = fs.existsSync(dir);
      if (replace) {
        if (!fs.existsSync(join(dir, name)))
          throw Error("Thư mục chưa được quản lý " + dir);
        const previous = fs.readFileSync(join(dir, name), "utf8");
        verify(dir, previous, JSON.parse(previous).tracks);
        fs.renameSync(dir, old);
      }
      try {
        fs.renameSync(tmp, dir);
      } catch (e) {
        if (replace) fs.renameSync(old, dir);
        throw e;
      }
      if (replace) fs.rmSync(old, { recursive: true });
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  return tracks;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const tracks = manifest(".voice", process.argv.includes("--check"));
  console.log(
    ".voice/release/" + name,
    tracks.length,
    "trạm",
    Object.fromEntries(
      Object.entries(Object.groupBy(tracks, (t) => t.status)).map(
        ([s, list]) => [s, list.length],
      ),
    ),
  );
}
