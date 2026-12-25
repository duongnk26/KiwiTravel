import { openTrial } from "./trial";
import { test, expect } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import postcss from "postcss";
import tailwind from "tailwind-reference";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import stationData from "../../data/hue-stations.json" with { type: "json" };

const stationAnswers = new Map(
  [
    ...stationData.historicalSites,
    ...Object.values(stationData.extraCategories),
  ].flatMap((b) => b.items.map((i) => [i.id, i.challenge.answerIndex] as const)),
);
const answerOf = (id: string) => stationAnswers.get(id)!;

// Render the real P0 phone with an empty trip. Keep the original layout and
// framework version, serve the same Vietnamese fonts locally for both pages.
test("P0 phone parity", async ({ page, context }, info) => {
  const original = readFileSync("index.html", "utf8");
  const css = await postcss([
    tailwind({ content: [{ raw: original, extension: "html" }] }),
  ]).process("@tailwind base;@tailwind components;@tailwind utilities;", {
    from: undefined,
  });
  const fonts = readdirSync("dist/assets")
    .filter((n) => n.endsWith(".css"))
    .map((n) =>
      readFileSync("dist/assets/" + n, "utf8")
        .match(/@font-face\{[^}]+\}/g)
        ?.join(""),
    )
    .join("");
  const html = original
    .replace(/<link[^>]+>/g, "")
    .replace(
      /<script src=.*?<\/script>/,
      "<style>" + fonts + css.css + "</style>",
    )
    .replaceAll("Source Serif 4", "Source Serif 4 Variable")
    .replaceAll("Variable Variable", "Variable")
    .replace(
      "state.entries = initEntries();\n      state.prevBingoCountMap = snapshotAllBingoCounts();\n      renderAll();\n    })();",
      `state.entries=initEntries();
 for(const e of Object.values(state.entries)) Object.assign(e,{stampedBy:null,playerStatus:{p1:'pending',p2:'pending'},notes:{},ratings:{},hasPhoto:false});
 state.screen='onboarding'; renderAll();
 })();`,
    );
  const base = "http://localhost:4188/";
  const ref = await context.newPage();
  await ref.route(base + "original", (r) =>
    r.fulfill({ contentType: "text/html", body: html }),
  );
  await ref.setViewportSize({ width: 390, height: 740 });
  await page.setViewportSize({ width: 390, height: 740 });
  await ref.goto(base + "original");
  // Keep both phone canvases at the same viewport origin and compositing layer.
  await ref.evaluate(() => {
    const phone = document.getElementById("phoneViewport")!;
    document.body.prepend(phone);
    for (const el of Array.from(document.body.children))
      if (el !== phone) (el as HTMLElement).hidden = true;
    document.body.style.padding = "0";
    document.body.style.margin = "0";
  });
  await page.goto(base);
  await openTrial(page);
  for (const p of [ref, page]) {
    // P0 prototype does not include narration audio widgets (tested separately in narration.spec.ts).
    await p.addStyleTag({
      content:
        "*{animation:none!important;transition:none!important}#phoneToast,.audio-pack,.station-player{display:none!important}",
    });
    await p.locator("#btnEnterHome").waitFor({ timeout: 3500 });
  }
  async function compare(name: string, selector?: string) {
    const shots = await Promise.all(
      [ref, page].map(async (p) => {
        if (selector)
          await p.locator(selector).first().click({ timeout: 4000 });
        // Compare the unchanged grid with P0 after matching the new tab order.
        if (p === page && selector?.includes("jump-site"))
          await p.locator("[data-history-mode=bingo]").click();
        if (p === ref)
          await p.evaluate(() => {
            const route = document.querySelector("[data-history-mode=route]");
            if (route) route.parentElement!.prepend(route);
            for (const [id, num] of [
              ["08", "10"],
              ["09", "08"],
              ["10", "09"],
            ]) {
              const cell = document.querySelector(
                '.bingo-cell[data-open-item="dn-' + id + '"]',
              );
              const label =
                cell &&
                Array.from(cell.querySelectorAll("span.tabular-nums")).find(
                  (x) => x.textContent?.trim() === id,
                );
              if (label) label.textContent = num;
            }
          });
        await p.waitForTimeout(150);
        await p.evaluate(() => document.fonts.ready);
        return p
          .locator("#phoneViewport")
          .screenshot({ animations: "disabled" });
      }),
    );
    const [a, b] = shots.map((x) => PNG.sync.read(x));
    expect([a.width, a.height]).toEqual([b.width, b.height]);
    const count = pixelmatch(a.data, b.data, null, a.width, a.height, {
      threshold: 0.1,
    });
    console.log(name, count);
    if (count && name === "home") {
      const layout = await Promise.all(
        [ref, page].map((p) =>
          p.locator("#phoneViewport").evaluate((root) =>
            Array.from(root.querySelectorAll("*"))
              .filter(
                (e) => e.getBoundingClientRect().width && e.tagName !== "path",
              )
              .map((e) => {
                const { x, y, width, height } = e.getBoundingClientRect(),
                  cs = getComputedStyle(e);
                return [
                  e.tagName,
                  e.id,
                  e.textContent?.trim().slice(0, 10),
                  x,
                  y,
                  width,
                  height,
                  cs.fontFamily,
                  cs.fontWeight,
                  cs.lineHeight,
                ].join("|");
              }),
          ),
        ),
      );
      console.log(
        "Layout differences",
        layout.map((list, i) =>
          list.filter((x) => !layout[1 - i].includes(x)).slice(0, 12),
        ),
      );
    }
    if (count > 0)
      for (const [idx, x] of shots.entries())
        await info.attach(name + idx, { body: x, contentType: "image/png" });
    // Cho phép nhiễu anti-aliasing tối đa 8 px (~0.003%) giữa các nền tảng.
    expect.soft(count, name).toBeLessThanOrEqual(8);
  }
  await compare("home", "#btnEnterHome");
  await compare("board", '[data-jump-site="minh-mang"]');
  await compare("sheet", '[data-open-item="mm-01"]');
  await compare("pick", `[data-pick-option="${answerOf("mm-01")}"]`);
  await compare("stamp", '[data-action="submit-answer"]');
  await compare("stampedBoard", "#btnCloseSheet");
  await page.locator("[data-history-mode=route]").click();
  await expect(page.locator(".route-stop.p1")).toHaveCount(1);
  await compare("grid", "[data-history-mode=bingo]");
  for (const [id, attr] of [
    ["dai-noi", "jump-site"],
    ["thien-mu", "jump-site"],
    ["cuisine", "open-section"],
  ]) {
    await Promise.all(
      [ref, page].map((p) => p.locator("#btnBackToHome").click()),
    );
    await compare(id, "[data-" + attr + '="' + id + '"]');
  }
  for (const id of ["codex", "seals", "recap"])
    await compare(id, '[data-phone-nav="' + id + '"]');
});
