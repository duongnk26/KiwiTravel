import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { data, demo, read, validate } from "./verify-data.mjs";

validate(data, demo);
const html = read("index.html");
const start = "      // BEGIN STATIONS";
const end = "      // END STATIONS";
for (const marker of [start,end]) assert.equal(html.split(marker).length, 2, marker);
assert.ok(html.indexOf(start) < html.indexOf(end));
const constants = {
  HISTORICAL_SITES: data.historicalSites,
  EXTRA_CATEGORIES: data.extraCategories,
  CUISINE_FILTERS: data.cuisineFilters,
  DICTIONARY_TABS: data.dictionaryTabs,
  DEMO_PROGRESS: demo
};
const code = Object.entries(constants).map(([name, value]) => {
  const json = JSON.stringify(value, null, 2).replaceAll("<", "\\u003c").replaceAll("\n", "\n      ");
  return "      const " + name + " = " + json + ";";
}).join("\n");
const next = [html.slice(0,html.indexOf(start)+start.length),code,html.slice(html.indexOf(end))].join("\n");
if (process.argv.includes("--check")) {
  if (next !== html) throw Error("Prototype out of sync. Run npm run sync:data");
} else if (next !== html) {
  writeFileSync(new URL("../index.html", import.meta.url), next);
}
console.log("PASS sync · 79 stations");
