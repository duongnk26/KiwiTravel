import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { readFileSync } from "node:fs";
const files = [
  "manifest.webmanifest",
  ...[32, 180, 192, 512].map((n) => "icons/icon-" + n + ".png"),
];
export default defineConfig({
  root: "app",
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
        if (process.env.DATABASE_URL) {
          const { default: handler } = await import("./server/handler.js");
          server.middlewares.use((req, res, next) =>
            req.url?.startsWith("/api/") ? void handler(req, res) : next(),
          );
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
