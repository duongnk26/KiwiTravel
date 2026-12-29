import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { data, demo, read, validate } from "./verify-data.mjs";

validate(data, demo);
const html = read("index.html");
const start = "      // BEGIN STATIONS";
const end = "      // END STATIONS";
for (const marker of [start,end]) assert.equal(html.split(marker).length, 2, marker);
assert.ok(html.indexOf(start) < html.indexOf(end));
const routes = JSON.parse(read("data/hue-routes.json")).sites;
const orderedSites = new Set(["bao-tang-co-vat", "tu-duc"]);
const orderedFor = (s) => {
  if (!orderedSites.has(s.id)) return s;
  const order = routes[s.id].stops.map(st => s.items.find(i => i.id === st.id));
  assert.deepEqual(new Set(order), new Set(s.items), s.id);
  return { ...s, items: order.map((item, i) => ({ ...item, order: i + 1 })) };
};
const constants = {
  HISTORICAL_SITES: data.historicalSites.map(orderedFor),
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
console.log("PASS sync · 103 stations");
