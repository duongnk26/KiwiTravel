import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const STATIONS_PATH = path.join(ROOT, "data/hue-stations.json");
const BUILT_DIR = path.join(ROOT, "knowledge/built");
const MAX_TOKENS_PER_SITE = 60000;

function fail(msg) {
  console.error("KB VERIFY FAILED:", msg);
  process.exit(1);
}

const manifestPath = path.join(BUILT_DIR, "manifest.json");
if (!fs.existsSync(manifestPath)) fail("Missing knowledge/built/manifest.json");

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const stations = JSON.parse(fs.readFileSync(STATIONS_PATH, "utf8"));
const expectedStationIds = new Set(
  [...stations.historicalSites, ...Object.values(stations.extraCategories)].flatMap(
    (g) => g.items.map((i) => i.id),
  ),
);

const seenStationIds = new Set();
const seenDocIds = new Set();

for (const site of manifest.sites) {
  const filePath = path.join(BUILT_DIR, `${site.siteId}.json`);
  if (!fs.existsSync(filePath)) fail(`Missing bundle ${site.siteId}.json`);
  if (site.estTokens > MAX_TOKENS_PER_SITE) {
    fail(
      `Site ${site.siteId} exceeds token budget (${site.estTokens} > ${MAX_TOKENS_PER_SITE})`,
    );
  }
  const bundle = JSON.parse(fs.readFileSync(filePath, "utf8"));
  for (const doc of bundle.docs) {
    if (!doc.id || seenDocIds.has(doc.id)) fail(`Duplicate/missing doc id: ${doc.id}`);
    seenDocIds.add(doc.id);
    if (doc.tier !== 1 && doc.tier !== 2) fail(`Invalid tier on ${doc.id}`);
    if (!doc.title || !doc.facts || doc.facts.length < 30) {
      fail(`Empty/too-short facts on ${doc.id}`);
    }
    if (!Array.isArray(doc.sources) || doc.sources.length === 0) {
      fail(`Missing sources on ${doc.id}`);
    }
    if (doc.stationId) {
      if (!doc.safeSummary) fail(`Missing safeSummary for anti-spoiler on ${doc.id}`);
      seenStationIds.add(doc.stationId);
    }
  }
}

for (const id of expectedStationIds) {
  if (!seenStationIds.has(id)) fail(`Missing Tier 1 station doc for ${id}`);
}

console.log(
  `KB verify OK: ${seenDocIds.size} docs (${seenStationIds.size}/${expectedStationIds.size} Tier 1 stations), ${(manifest.totals.totalBytes / 1024).toFixed(1)} KB total.`,
);
