import fs from "node:fs";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { productionCatalog, retakes } from "./voice.mjs";

const hash = (x) => createHash("sha256").update(x).digest("hex");
const read = (file, fallback) =>
  fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : fallback;
// Fields in the locked sheets are single-line, with optional CSV quoting.
function sheet(name) {
  return fs
    .readFileSync("docs/thuyet-minh/dot-20/" + name + ".csv", "utf8")
    .trimEnd()
    .split(/\r?\n/)
    .slice(1)
    .map((line) =>
      Array.from(("," + line).matchAll(/,(?:"((?:[^"]|"")*)"|([^,]*))/g), (m) =>
        (m[1] ?? m[2]).replaceAll('""', '"'),
      ),
    );
}
export function inventory(root, media) {
  const verdicts = new Map(sheet("phieu-duyet").map((r) => [r[0], r]));
  const terms = sheet("79/pronunciation");
  const audit = read(root + "/audit.json", []);
  const quality = read(root + "/quality.json", null);
  const variants = retakes();
  const saved = read(root + "/reviews.json", {});
  media.clear();
  return productionCatalog().map((row) => {
    const { id, title, site } = row;
    const v = verdicts.get(id);
    if (v?.length !== 12 || v[3] !== row.file) throw Error(id);

    function take(r, second) {
      const file = root + "/" + (second ? "take2/" : "") + r.file;
      if (!fs.existsSync(file)) return null;
      const j = read(file + ".json", {});
      const bytes = fs.statSync(file).size;
      const fingerprint = hash(
        JSON.stringify({
          text: r.text,
          voiceId: "dieu-ly",
          engine: "v4",
          speed: 1,
        }),
      );
      if (
        j.fingerprint !== fingerprint ||
        hash(fs.readFileSync(file)) !== j.sha256 ||
        !(j.metrics?.seconds > 0)
      )
        throw Error("Sai bản " + id);
      const key = id + "-" + j.sha256;
      const report = quality
        ? quality.rows.find((q) => q.key === key)
        : !second && audit.find((q) => q.id === id);
      const initial = second
        ? "Đã tạo lại"
        : v[11].startsWith("Đạt")
          ? "Đạt"
          : v[11]
            ? "Cần sửa"
            : "Chờ nghe";
      media.set("/mp3/" + key, file);
      return {
        key,
        seconds: j.metrics.seconds,
        bytes,
        text: r.text,
        version: second || id === "ls-03" ? 2 : 1,
        label: second || id === "ls-03" ? "Bản 2" : "Bản 1",
        initial,
        status: initial,
        notes: second ? "" : v[8],
        ...saved[key],
        flags: report ? [...report.alerts, ...report.review] : [],
      };
    }
    const variant = variants.find((r) => r.id === id);
    const takes = [variant && take(variant, true), take(row, false)].filter(
      Boolean,
    );
    return {
      id,
      title,
      site,
      text: row.text,
      focus: v[4],
      terms: terms
        .filter(([, ids]) => ids.split(" ").includes(id))
        .map(([term]) => term),
      flags: takes[0]?.flags ?? [],
      takes,
    };
  });
}

export function reviewServer(root = ".voice") {
  const media = new Map();
  return createServer(async (req, res) => {
    const origin = "http://127.0.0.1:" + req.socket.localPort;
    const path = req.url;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    function send(code, data = "", type = "text/plain") {
      res.writeHead(code, { "Content-Type": type + "; charset=utf-8" });
      res.end(data);
    }
    try {
      if (
        "http://" + req.headers.host !== origin ||
        (req.headers.origin && req.headers.origin !== origin)
      )
        return send(403);
      if (req.method === "POST" && media.has(path)) {
        if (
          req.headers.origin !== origin ||
          req.headers["content-type"] !== "application/json"
        )
          return send(403);
        let raw = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 32000) return send(413);
        }
        const { status, notes, updated } = JSON.parse(raw);
        if (
          !["Cần sửa", "Đạt", "Chờ nghe", "Đã tạo lại"].includes(status) ||
          typeof notes !== "string" ||
          notes.length > 5000
        )
          return send(400);
        const file = root + "/reviews.json",
          key = path.slice(5),
          saved = read(file, {});
        if (saved[key]?.updated !== updated) return send(409);
        saved[key] = { status, notes, updated: new Date().toISOString() };
        fs.writeFileSync(file + ".tmp", JSON.stringify(saved, null, 2));
        fs.renameSync(file + ".tmp", file);
        return send(200, JSON.stringify(saved[key]), "application/json");
      }
      if (req.method !== "GET") return send(405);
      if (path === "/")
        return send(
          200,
          fs.readFileSync(new URL("./voice-review.html", import.meta.url)),
          "text/html",
        );
      if (path === "/tracks")
        return send(
          200,
          JSON.stringify(inventory(root, media)),
          "application/json",
        );
      if (!media.has(path)) return send(404);
      const file = media.get(path),
        size = fs.statSync(file).size;
      const range = req.headers.range;
      const match = /^bytes=(\d+)-(\d*)$/.exec(range);
      const start = Number(match?.[1] || 0),
        end = Math.min(size - 1, Number(match?.[2] || size - 1));
      if (range && (!match || start > end)) return send(416);
      if (range)
        res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
      res.writeHead(range ? 206 : 200, {
        "Accept-Ranges": "bytes",
        "Content-Type": "audio/mpeg",
        "Content-Length": end - start + 1,
      });
      fs.createReadStream(file, { start, end })
        .on("error", () => res.destroy())
        .pipe(res);
    } catch (e) {
      console.error(e.message);
      send(500, "Kiểm tra dữ liệu trong terminal.");
    }
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  reviewServer().listen(5222, "127.0.0.1", () =>
    console.log("http://127.0.0.1:5222"),
  );
