import { chromium, webkit, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
const old = process.argv[2];
if (!old) throw Error("Truyền thư mục dist của bản ổn định.");
let dir = "dist";
const s = createServer((req, res) => {
  const path = req.url.split("?")[0];
  if (path.includes("..")) {
    res.statusCode = 400;
    return res.end();
  }
  if (path.startsWith("/api/")) {
    if (path === "/api/session")
      return res.end(
        JSON.stringify({
          tripId: "rehearsal",
          active: "p1",
          entries: null,
          personal: null,
          profiles: {},
          status: "active",
          revision: 1,
          poll: 4000,
          idle: 30000,
        }),
      );
    res.statusCode = 503;
    return res.end("{}");
  }
  const type =
    path === "/"
      ? "text/html"
      : {
          js: "text/javascript",
          css: "text/css",
          woff2: "font/woff2",
          png: "image/png",
        }[path.split(".").pop()] || "application/json";
  res.setHeader("Content-Type", type);
  res.setHeader("Cache-Control", "no-store");
  try {
    res.end(readFileSync(dir + (path === "/" ? "/index.html" : path)));
  } catch {
    res.statusCode = 404;
    res.end();
  }
});
await new Promise((r) => s.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + s.address().port + "/";
try {
  for (const engine of [chromium, webkit]) {
    dir = "dist";
    const browser = await engine.launch();
    try {
      const ctx = await browser.newContext();
      await ctx.addCookies([{ name: "soan-online", value: "1", url }]);
      let p = await ctx.newPage();
      p.setDefaultTimeout(10000);
      await p.goto(url);
      await p.waitForFunction(() => !!navigator.serviceWorker.controller);
      await p.locator("[data-online=true] [data-jump-site=minh-mang]").click();
      await ctx.setOffline(true);
      await p.locator(".bingo-cell").first().click();
      await p.locator("#sheetObsInput").fill("Giữ lại khi quay về");
      await expect(p.locator(".sync-chip")).toContainText("đồng bộ · 1");
      dir = old;
      await p.close();
      await ctx.setOffline(false);
      p = await ctx.newPage();
      await p.goto(url);
      await p.evaluate(async () => {
        const r = await navigator.serviceWorker.ready;
        await r.update();
      });
      await p.waitForFunction(
        async () => !!(await navigator.serviceWorker.getRegistration()).waiting,
      );
      await p.close();
      p = await ctx.newPage();
      p.setDefaultTimeout(10000);
      const version = readFileSync(old + "/sw.js", "utf8").split("'")[1];
      await p.goto(url);
      await p.waitForFunction(
        async (v) => (await caches.keys()).includes(v),
        version,
      );
      await ctx.setOffline(true);
      await p.reload();
      const previousScript = readFileSync(old + "/index.html", "utf8").match(
        /src="(\/assets\/index-[^"]+\.js)"/,
      )[1];
      await expect(p.locator("script[type=module][src]")).toHaveAttribute(
        "src",
        previousScript,
      );
      await expect(p.locator(".sync-chip")).toContainText("đồng bộ · 1");
      await p.locator("[data-online=true] [data-jump-site=minh-mang]").click();
      await p.locator(".bingo-cell").first().click();
      await expect(p.locator("#sheetObsInput")).toHaveValue(
        "Giữ lại khi quay về",
      );
      console.log(engine.name(), "rollback OK", version);
    } finally {
      await browser.close();
    }
  }
} finally {
  s.close();
}
