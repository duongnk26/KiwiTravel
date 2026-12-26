import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
const release = ".voice/release";
const manifest = release + "/audio-manifest.json";
type Track = {
  stationId: string;
  audioUrl: string;
  duration: number;
  fileSize: number;
  version: number;
  status: string;
};
function approvedTracks() {
  if (!existsSync(manifest)) return [];
  execFileSync(process.execPath, ["scripts/voice-manifest.mjs", "--check"], {
    stdio: "inherit",
  });
  const tracks: Track[] = JSON.parse(readFileSync(manifest, "utf8")).tracks;
  return tracks
    .filter((t) => t.status === "approved" && t.audioUrl)
    .map((t) => ({
      stationId: t.stationId,
      audioUrl: t.audioUrl,
      durationSec: t.duration,
      sizeBytes: t.fileSize,
      version: t.version,
    }));
}
const tracks = approvedTracks();
const audio = new Map(
  tracks.map((t) => [t.audioUrl, readFileSync(release + t.audioUrl)]),
);
const files = [
  "manifest.webmanifest",
  ...[32, 180, 192, 512].map((n) => "icons/icon-" + n + ".png"),
];
export default defineConfig({
  root: "app",
  define: { __STATION_AUDIO__: JSON.stringify(tracks) },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: "react", test: /node_modules\/react/ }],
        },
      },
    },
  },
  plugins: [
    react(),
    tailwind(),
    {
      name: "shared-assets",
      async configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const data = audio.get(req.url ?? "");
          if (!data) return next();
          res.setHeader("Content-Type", "audio/mpeg");
          res.setHeader("Accept-Ranges", "bytes");
          const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
          const start = range ? Number(range[1]) : 0;
          const end = range?.[2]
            ? Math.min(Number(range[2]), data.length - 1)
            : data.length - 1;
          if (start > end) {
            res.statusCode = 416;
            res.setHeader("Content-Range", "bytes */" + data.length);
            return res.end();
          }
          if (range) {
            res.statusCode = 206;
            res.setHeader(
              "Content-Range",
              `bytes ${start}-${end}/${data.length}`,
            );
          }
          res.setHeader("Content-Length", end - start + 1);
          res.end(data.subarray(start, end + 1));
        });
        if (process.env.DATABASE_URL) {
          const [{ default: handler }, { default: visionHandler }] =
            await Promise.all([
              import("./server/handler.js"),
              import("./server/vision.js"),
            ]);
          server.middlewares.use((req, res, next) => {
            if (req.url === "/api/vision") return void visionHandler(req, res);
            if (req.url?.startsWith("/api/")) return void handler(req, res);
            return next();
          });
        }
        server.middlewares.use((req, res, next) => {
          const path = req.url?.slice(1);
          if (!path || !files.includes(path)) return next();
          res.setHeader(
            "Content-Type",
            path.endsWith("png") ? "image/png" : "application/manifest+json",
          );
          res.end(readFileSync(path));
        });
      },
      generateBundle() {
        for (const [url, source] of audio)
          this.emitFile({ type: "asset", fileName: url.slice(1), source });
        for (const fileName of files)
          this.emitFile({
            type: "asset",
            fileName,
            source: readFileSync(fileName),
          });
      },
    },
  ],
});
