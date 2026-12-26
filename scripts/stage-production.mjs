import {
  cpSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  readdirSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { manifest } from "./voice-manifest.mjs";

const tracks = manifest(".voice", true).filter((t) => t.audioUrl);
if (!tracks.length) throw Error("Chưa có audio được duyệt");
execFileSync("npm", ["run", "build"], {
  stdio: ["ignore", 2, 2],
  env: { ...process.env, VITE_VERCEL_ENV: "production" },
});
const allowed = new Set(tracks.map((t) => t.audioUrl.slice(1)));
for (const f of readdirSync("dist", { recursive: true })) {
  if (f.endsWith(".mp3") && !allowed.has(f)) throw Error(f);
}
for (const t of tracks) {
  if (
    createHash("sha256")
      .update(readFileSync("dist" + t.audioUrl))
      .digest("hex") !== t.checksum
  )
    throw Error(t.stationId);
}
const dir = mkdtempSync(join(tmpdir(), "kiwi-release-"));
for (const path of [
  "api",
  "app/src/portraits.ts",
  "server",
  "shared",
  "knowledge/built",
  "data/hue-stations.json",
  "data/hue-routes.json",
  "tsconfig.json",
  "package.json",
  "package-lock.json",
  ".vercel/project.json",
]) {
  cpSync(path, join(dir, path), { recursive: true });
}
cpSync("dist", join(dir, "web-release"), { recursive: true });
const config = JSON.parse(readFileSync("vercel.json", "utf8"));
config.buildCommand = "cp -R web-release dist";
writeFileSync(join(dir, "vercel.json"), JSON.stringify(config));
console.log(dir);
