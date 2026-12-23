// Original mobile templates from P0. Only trusted SVG and escaped user text enter markup.
import data from "../../data/hue-stations.json";
import { portraits as CHARACTERS } from "./portraits";
import {
  computeBingo,
  getNextStation,
  locked as isTileBothFailed,
  other as otherSlot,
} from "../../shared/game";
const {
  historicalSites: HISTORICAL_SITES,
  extraCategories: EXTRA_CATEGORIES,
  cuisineFilters: CUISINE_FILTERS,
  dictionaryTabs: DICTIONARY_TABS,
} = data;
function sealDisplayText(rawName, fallback) {
  const clean = (rawName || fallback).trim().toUpperCase();
  if (!clean) return fallback;
  if (clean.length <= 4) return clean;
  return clean.charAt(0);
}

function sealFontSize(text) {
  if (text.length <= 2) return 17;
  if (text.length === 3) return 14;
  return 12;
}

function renderSealStamp(slot, rawName, sizeClass = "w-11 h-11", options = {}) {
  const rough = options.rough !== false;
  const filterAttr = rough ? ' filter="url(#seal-rough)"' : "";
  if (slot === "cert") {
    // Shared square vermilion seal for Sắc phong certificates (--do-son)
    const txt = sealDisplayText(rawName, "ĐẠT");
    const fs = sealFontSize(txt);
    return `
            <svg viewBox="0 0 64 64" class="${sizeClass} block" role="img" aria-label="Ấn chứng nhận vuông ${esc(txt)}">
              <g${filterAttr}>
                <rect x="7" y="7" width="50" height="50" fill="none" stroke="var(--do-son)" stroke-width="3.2"/>
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="var(--do-son)" stroke-width="1"/>
                <path d="M12 18H18V12M46 12V18H52M52 46H46V52M18 52V46H12" fill="none" stroke="var(--do-son)" stroke-width="1.2"/>
                <text x="32" y="37.5" text-anchor="middle" fill="var(--do-son)" font-family="'Source Serif 4 Variable', Georgia, serif" font-size="${fs}" font-weight="600" letter-spacing="0">${esc(txt)}</text>
              </g>
            </svg>`;
  }
  if (slot === "p1") {
    // Minh: circular vermilion seal (--do-son) with minimal Huế lotus crest
    const txt = sealDisplayText(rawName, "MINH");
    const fs = sealFontSize(txt);
    return `
            <svg viewBox="0 0 64 64" class="${sizeClass} block" role="img" aria-label="Ấn triện tròn ${esc(txt)}">
              <g${filterAttr}>
                <circle cx="32" cy="32" r="27" fill="none" stroke="var(--do-son)" stroke-width="3.2"/>
                <circle cx="32" cy="32" r="22.5" fill="none" stroke="var(--do-son)" stroke-width="1"/>
                <!-- Minimal 3-petal lotus crest -->
                <path d="M32 13.5C34 16 34 19 32 21C30 19 30 16 32 13.5Z" fill="var(--do-son)"/>
                <path d="M27.5 16C29.2 16.5 30.2 18.2 31 20.5C28.8 20.2 27.2 18.6 27.5 16Z" fill="var(--do-son)"/>
                <path d="M36.5 16C34.8 16.5 33.8 18.2 33 20.5C35.2 20.2 36.8 18.6 36.5 16Z" fill="var(--do-son)"/>
                <text x="32" y="37.5" text-anchor="middle" fill="var(--do-son)" font-family="'Source Serif 4 Variable', Georgia, serif" font-size="${fs}" font-weight="600" letter-spacing="0">${esc(txt)}</text>
                <rect x="29.8" y="43.5" width="4.4" height="4.4" transform="rotate(45 32 45.7)" fill="var(--do-son)"/>
              </g>
            </svg>`;
  }
  // An: square Huế men lam seal (--lam) with notched inner imperial frame
  const txt = sealDisplayText(rawName, "AN");
  const fs = sealFontSize(txt);
  return `
          <svg viewBox="0 0 64 64" class="${sizeClass} block" role="img" aria-label="Ấn triện vuông ${esc(txt)}">
            <g${filterAttr}>
              <rect x="7" y="7" width="50" height="50" fill="none" stroke="var(--lam)" stroke-width="3.2"/>
              <rect x="12" y="12" width="40" height="40" fill="none" stroke="var(--lam)" stroke-width="1"/>
              <path d="M12 18H18V12M46 12V18H52M52 46H46V52M18 52V46H12" fill="none" stroke="var(--lam)" stroke-width="1.2"/>
              <text x="32" y="37.5" text-anchor="middle" fill="var(--lam)" font-family="'Source Serif 4 Variable', Georgia, serif" font-size="${fs}" font-weight="600" letter-spacing="0">${esc(txt)}</text>
            </g>
          </svg>`;
}

// Crisp 18–20px emblem for buttons (zero blur filter)
function renderButtonSealIcon(slot, color = "var(--the)") {
  if (slot === "p1") {
    return `
            <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 block" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" fill="none" stroke="${color}" stroke-width="1.8"/>
              <circle cx="12" cy="12" r="6.5" fill="none" stroke="${color}" stroke-width="0.9"/>
              <path d="M12 7.5C13.3 9.5 13.3 12 12 13.5C10.7 12 10.7 9.5 12 7.5Z" fill="${color}"/>
              <rect x="10.8" y="15.2" width="2.4" height="2.4" transform="rotate(45 12 16.4)" fill="${color}"/>
            </svg>`;
  }
  return `
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 block" aria-hidden="true">
            <rect x="3.5" y="3.5" width="17" height="17" fill="none" stroke="${color}" stroke-width="1.8"/>
            <rect x="6.5" y="6.5" width="11" height="11" fill="none" stroke="${color}" stroke-width="0.9"/>
            <rect x="10.4" y="10.4" width="3.2" height="3.2" fill="${color}"/>
          </svg>`;
}

const ICONS = {
  gate: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 10h18M5 10v10M19 10v10M3 20h18M10 20v-4a2 2 0 0 1 4 0v4M7 10l5-5 5 5"/></svg>',
  pillar:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 3v18M12 3l6 3-6 2M6 21h12M9 12h6"/></svg>',
  bridge:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 15c3-5 15-5 18 0M3 18h18M6 15v3M18 15v3"/></svg>',
  stele:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M7 20V8a5 5 0 0 1 10 0v12M5 20h14M10 11h4M10 15h4"/></svg>',
  roof: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 13c3-1 6-3 9-7 3 4 6 6 9 7M6 13v6h12v-6"/></svg>',
  poem: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="4" y="4" width="16" height="16"/><path d="M8 9h8M8 13h5M8 17h3"/></svg>',
  temple:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 11l8-6 8 6M5 11v8h14v-8M9 19v-5h6v5"/></svg>',
  urn: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M7 8h10l-1 8H8L7 8zM6 8h12M9 16l-1 4M15 16l1 4M9 5h6"/></svg>',
  pagoda:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 3l2 4h-4l2-4zM8 10h8l-1-3H9l-1 3zM6 14h12l-1.5-4h-9L6 14zM5 19h14l-1.5-5h-11L5 19z"/></svg>',
  lotus:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 5c2 3 3 6 0 11-3-5-2-8 0-11zM12 16c-3-1-6-3-7-7 3 0 5 2 7 4M12 16c3-1 6-3 7-7-3 0-5 2-7 4M5 19h14"/></svg>',
  dragon:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 17c2-4 5-6 9-6 2 0 4-1 5-3-1-2-3-3-6-3-4 0-7 2-8 6M12 11v6"/></svg>',
  mosaic:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 3l8 9-8 9-8-9 8-9zM12 8l3.5 4L12 16l-3.5-4L12 8z"/></svg>',
  wall: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="7" width="18" height="10"/><path d="M3 12h18M9 7v5M15 12v5"/></svg>',
  wood: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 11l9-6 9 6M5 11v9M19 11v9M9 11v9M15 11v9M3 20h18"/></svg>',
  seal: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="4" y="4" width="16" height="16"/><path d="M8 8h8v8H8zM12 8v8M8 12h8"/></svg>',
  bell: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 17h12l-1.5-5V9a4.5 4.5 0 0 0-9 0v3L6 17zM10 17a2 2 0 0 0 4 0"/></svg>',
  car: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 14l2-5h10l2 5v4H5v-4zM3 14h18"/></svg>',
  tree: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 3l5 7h-3l4 6H6l4-6H7l5-7zM12 16v5"/></svg>',
  bowl: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 12h16a8 8 0 0 1-16 0zM7 20h10M9 8c0-1.5 1-2 1-3M14 8c0-1.5 1-2 1-3"/></svg>',
  coffee:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 10h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-6zM16 11h2a2.5 2.5 0 0 1 0 5h-2M8 6h5"/></svg>',
  dish: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 19c1-8 6-13 14-14-1 8-6 13-14 14zM5 19l8-8"/></svg>',
  music:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/></svg>',
  river:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 13c3-2 5 2 8 0s5 2 10 0M3 18c3-2 5 2 8 0s5 2 10 0"/></svg>',
  shop: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 9l1.5-4h13L20 9v2a2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0V9zM5 13v7h14v-7"/></svg>',
  camera:
    '<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 8h4l1.5-2h5L16 8h4v11H4V8z"/><circle cx="12" cy="13.5" r="3"/></svg>',
  lock: '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  compass:
    '<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="9"/><path d="M14.5 9.5l-1.5 5-5 1.5 1.5-5 5-1.5z"/></svg>',
  book: '<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM8 7h7M8 11h5"/></svg>',
  award:
    '<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="9" r="5"/><path d="M9 13.5L7.5 21l4.5-2.5L16.5 21 15 13.5"/></svg>',
  spark:
    '<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 3l2.2 6.8H21l-5.5 4 2.1 6.7L12 16.4l-5.6 4.1 2.1-6.7L3 9.8h6.8L12 3z"/></svg>',
  check:
    '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12l5 5 9-10"/></svg>',
  chevDown:
    '<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 9l6 6 6-6"/></svg>',
};

/* Crisp Kỳ Đài (1807) 3-tier truncated pyramid illustration in men lam Huế */
const HOME_HERO_SVG = `
        <svg viewBox="0 0 360 108" class="w-full h-auto block" role="img" aria-label="Minh họa Kỳ Đài Huế 3 tầng đài chóp cụt">
          <rect width="360" height="108" fill="var(--lam-nhat)"/>
          <!-- Subtle porcelain geometric lattice (9% opacity) -->
          <g stroke="var(--lam)" stroke-width="1" fill="none" opacity="0.09">
            <path d="M0 18h24v24H8V26h8M48 18h24v24H56V26h8M96 18h24v24h-16V26h8M240 18h24v24h-16V26h8M288 18h24v24h-16V26h8M336 18h24v24h-16V26h8"/>
            <path d="M24 0v18M72 0v18M120 0v18M264 0v18M312 0v18"/>
          </g>
          <!-- Porcelain moon behind Kỳ Đài -->
          <circle cx="180" cy="60" r="34" fill="var(--the)" opacity="0.9"/>
          <circle cx="180" cy="60" r="34" fill="none" stroke="var(--lam)" stroke-width="1.5" opacity="0.35"/>
          <!-- Distant Ngũ Phụng Pavilion silhouette (separated in background, not under flagpole) -->
          <g fill="var(--lam)" opacity="0.2">
            <path d="M26 90 L38 80 L84 80 L96 90 Z"/>
            <path d="M36 80 L61 70 L86 80 Z"/>
            <path d="M264 90 L276 80 L322 80 L334 90 Z"/>
            <path d="M274 80 L299 70 L324 80 Z"/>
          </g>
          <!-- Soft tree silhouettes -->
          <path d="M62 90 Q78 64 98 74 Q108 62 122 78 L122 90 Z" fill="var(--lam)" opacity="0.28"/>
          <path d="M238 78 Q252 62 262 74 Q282 64 298 90 L238 90 Z" fill="var(--lam)" opacity="0.28"/>
          <!-- Kỳ Đài 3-tier truncated brick pyramid -->
          <!-- Tier 1 (bottom widest) -->
          <polygon points="56,90 304,90 318,108 42,108" fill="var(--muc)"/>
          <!-- Tier 2 (middle) -->
          <polygon points="94,75 266,75 276,90 84,90" fill="var(--lam)"/>
          <!-- Tier 3 (upper platform) -->
          <polygon points="130,61 230,61 238,75 122,75" fill="var(--muc)"/>
          <!-- Subtle balustrade / parapet rule atop Tier 3 -->
          <line x1="128" y1="61" x2="232" y2="61" stroke="var(--the)" stroke-width="1.2" opacity="0.8"/>
          <line x1="128" y1="58" x2="232" y2="58" stroke="var(--muc)" stroke-width="1" stroke-dasharray="4 3" opacity="0.7"/>
          <!-- Central Kỳ Đài flagpole rising directly from Tier 3 -->
          <line x1="180" y1="12" x2="180" y2="61" stroke="var(--muc)" stroke-width="2.2"/>
          <path d="M180 15 Q196 12 210 17 L207 30 Q193 26 180 29 Z" fill="var(--lam)"/>
          <circle cx="193.5" cy="21.5" r="2.3" fill="var(--the)"/>
          <!-- Ground line -->
          <line x1="0" y1="90" x2="360" y2="90" stroke="var(--muc)" stroke-width="1.2" opacity="0.35"/>
        </svg>
      `;

/* ----------------------------------------------------------------
         2. 4 Selectable Huế Character Portraits (Men lam Huế duotone)
         ---------------------------------------------------------------- */
function getChar(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}
const ALL_ITEMS = [];
HISTORICAL_SITES.forEach((s) =>
  s.items.forEach((i) =>
    ALL_ITEMS.push({
      item: i,
      groupType: "history",
      groupId: s.id,
      groupName: s.shortName,
    }),
  ),
);
Object.values(EXTRA_CATEGORIES).forEach((c) =>
  c.items.forEach((i) =>
    ALL_ITEMS.push({
      item: i,
      groupType: c.id,
      groupId: c.id,
      groupName: c.shortName,
    }),
  ),
);
function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderPages(state) {
  function pInfo(slot) {
    const p = state.players[slot];
    const ch = getChar(p.charId);
    return {
      slot,
      name:
        (p.name || (slot === "p1" ? "Minh" : "An")).trim() ||
        (slot === "p1" ? "Minh" : "An"),
      char: ch,
      color: slot === "p1" ? "var(--do-son)" : "var(--lam)",
      soft: slot === "p1" ? "var(--do-nhat)" : "var(--lam-nhat)",
      border: slot === "p1" ? "var(--do-son)" : "var(--lam)",
    };
  }

  function findMeta(itemId) {
    return ALL_ITEMS.find((x) => x.item.id === itemId);
  }

  function getCurrentBoardConfig() {
    if (state.activeSection === "history") {
      const site =
        HISTORICAL_SITES.find((s) => s.id === state.activeSiteId) ||
        HISTORICAL_SITES[0];
      return {
        key: `site:${site.id}`,
        isHistory: true,
        site,
        name: site.name,
        shortName: site.shortName,
        cols: site.cols,
        rows: site.rows,
        subtitle: site.subtitle,
        items: site.items,
      };
    }
    const cat = EXTRA_CATEGORIES[state.activeSection];
    return {
      key: `cat:${cat.id}`,
      isHistory: false,
      cat,
      name: cat.name,
      shortName: cat.shortName,
      cols: cat.cols,
      rows: cat.rows,
      subtitle: cat.subtitle,
      items: cat.items,
    };
  }

  function isTileComplete(e) {
    return Boolean(e && e.stampedBy);
  }

  function isTileOneFailed(e) {
    return Boolean(
      e &&
      !e.stampedBy &&
      (e.playerStatus.p1 === "failed") !== (e.playerStatus.p2 === "failed"),
    );
  }

  function isTileResolved(e) {
    return isTileComplete(e) || isTileBothFailed(e);
  }

  function renderFailedStampSvg(sizeClass = "w-9 h-9") {
    return `<svg viewBox="0 0 40 40" class="${sizeClass} block" aria-hidden="true">
          <rect x="4" y="4" width="32" height="32" rx="4" fill="none" stroke="var(--khoa-chu)" stroke-width="2" stroke-dasharray="3 2"/>
          <path d="M12 12 L28 28 M28 12 L12 28" stroke="var(--khoa-chu)" stroke-width="3" stroke-linecap="square"/>
        </svg>`;
  }

  function computeGridBingos(items, cols, rows) {
    const { won } = computeBingo({ items, cols, rows }, state.entries);
    const decorate = (l) => ({
      ...l,
      type: l.label.startsWith("Hàng") ? "row" : "other",
      idx: Number(l.label.split(" ")[1]) - 1,
    });
    return {
      lines: won.map(decorate),
      failedCount: items.filter((i) => isTileBothFailed(state.entries[i.id]))
        .length,
    };
  }
  function getNextSequentialStop(site) {
    const id = getNextStation(site, state.entries);
    return site.items.find((i) => i.id === id);
  }
  function snapshotAllBingoCounts() {
    const res = {};
    HISTORICAL_SITES.forEach((s) => {
      res[`site:${s.id}`] = computeGridBingos(
        s.items,
        s.cols,
        s.rows,
      ).lines.length;
    });
    Object.values(EXTRA_CATEGORIES).forEach((c) => {
      res[`cat:${c.id}`] = computeGridBingos(
        c.items,
        c.cols,
        c.rows,
      ).lines.length;
    });
    return res;
  }

  function getTotals() {
    let total = ALL_ITEMS.length;
    let done = 0;
    let p1 = 0;
    let p2 = 0;
    const photoCount = state.photoCount ?? 0;
    let failedBoth = 0;
    let p1Failed = 0;
    let p2Failed = 0;
    ALL_ITEMS.forEach(({ item }) => {
      const e = state.entries[item.id];
      if (e.stampedBy) {
        done++;
        if (e.stampedBy === "p1") p1++;
        else p2++;
      } else if (isTileBothFailed(e)) {
        failedBoth++;
      }
      if (!e.stampedBy && e.playerStatus.p1 === "failed") p1Failed++;
      if (!e.stampedBy && e.playerStatus.p2 === "failed") p2Failed++;

    });
    const bingoMap = snapshotAllBingoCounts();
    const totalBingos = Object.values(bingoMap).reduce((a, b) => a + b, 0);
    return {
      total,
      done,
      p1,
      p2,
      photoCount,
      failedBoth,
      p1Failed,
      p2Failed,
      totalBingos,
      bingoMap,
    };
  }

  function getDiplomas() {
    const dnDone = HISTORICAL_SITES[0].items.filter(
      (i) => state.entries[i.id].stampedBy,
    ).length;
    const tombsDone = ["minh-mang", "tu-duc", "khai-dinh"].filter(
      (sid) =>
        HISTORICAL_SITES.find((x) => x.id === sid).items.filter(
          (i) => state.entries[i.id].stampedBy,
        ).length >= 3,
    ).length;
    const arDone = EXTRA_CATEGORIES.architecture.items.filter(
      (i) => state.entries[i.id].stampedBy,
    ).length;
    const cuDone = EXTRA_CATEGORIES.cuisine.items.filter(
      (i) => state.entries[i.id].stampedBy,
    ).length;
    const lsDone = EXTRA_CATEGORIES.lifestyle.items.filter(
      (i) => state.entries[i.id].stampedBy,
    ).length;
    const totals = getTotals();

    return [
      {
        id: "khai-mo",
        title: "Khai Mở Cố Đô",
        rank: "Khởi hành Kinh kỳ",
        req: "Đạt 1 đường Bingo hoặc 5 ấn",
        unlocked: totals.totalBingos >= 1 || totals.done >= 5,
        desc: "Đã bắt đầu đọc được quy luật kiến trúc và lịch sử kinh thành Huế.",
      },
      {
        id: "noi-cung",
        title: "Quốc Sử Biên Tu",
        rank: "Quốc Sử Quán",
        req: "Đóng ấn từ 6 trạm Đại Nội",
        unlocked: dnDone >= 6,
        desc: "Thạo trình tự triều nghi từ Kỳ Đài, Ngọ Môn tới Điện Thái Hòa.",
      },
      {
        id: "tam-lang",
        title: "Thông Hiểu Tam Lăng",
        rank: "Khâm Thiên Giám",
        req: "Đóng từ 3 ấn ở ít nhất 2 lăng",
        unlocked: tombsDone >= 2,
        desc: "Đọc được thế đất vạn niên và dấu ấn riêng của Minh Mạng, Tự Đức, Khải Định.",
      },
      {
        id: "cong-bo",
        title: "Công Bộ Thị Lang",
        rank: "Bộ Công triều Nguyễn",
        req: "Đóng ấn từ 4 mục Kiến trúc",
        unlocked: arDone >= 4,
        desc: "Tinh mắt nhận diện móng rồng, bình phong, pháp lam, nhất thi nhất họa.",
      },
      {
        id: "ngu-thien",
        title: "Tinh Hoa Thượng Thiện",
        rank: "Thượng Thiện Sở",
        req: "Đóng ấn từ 3 món Huế",
        unlocked: cuDone >= 3,
        desc: "Hiểu chiều sâu mắm ruốc, bánh nhỏ chén cạn và cách cân vị Huế.",
      },
      {
        id: "tri-ky",
        title: "Tri Kỷ Cố Đô",
        rank: "Song hành Kinh kỳ",
        req: "Từ 10 ấn & có trải nghiệm Nhịp sống",
        unlocked: totals.done >= 10 && lsDone >= 1,
        desc: "Hai người đồng hành chậm rãi qua 4 ngày 3 đêm bên dòng Hương.",
      },
    ];
  }
  function renderHome() {
    const totals = getTotals();
    const overallPct = Math.round((totals.done / totals.total) * 100);
    const activeSite =
      HISTORICAL_SITES.find((s) => s.id === state.activeSiteId) ||
      HISTORICAL_SITES[0];
    const nextStop = getNextSequentialStop(activeSite);
    const histTotal = HISTORICAL_SITES.reduce(
      (sum, s) => sum + s.items.length,
      0,
    );
    const histDone = HISTORICAL_SITES.reduce(
      (sum, s) =>
        sum + s.items.filter((i) => state.entries[i.id].stampedBy).length,
      0,
    );

    return `
          <div class="space-y-4 pb-2">
            <!-- Hero Card with men lam Huế illustration & 9% geometric pattern -->
            <div class="header-men-lam overflow-hidden rounded-[6px]" style="border:2px solid var(--vien);">
              ${HOME_HERO_SVG}
              <div class="px-3.5 py-3 space-y-2" style="background:var(--the);">
                <h2 class="hue-serif text-xl font-semibold" style="color:var(--muc);">Huế — Kinh Đô Xưa</h2>
                <div class="space-y-1.5">
                  <div class="flex items-center justify-between text-xs tabular-nums" style="color:var(--muc-phu);">
                    <span><strong style="color:var(--muc);">${totals.done}/${totals.total} ấn</strong> · <strong style="color:var(--lam);">${totals.totalBingos} đường Bingo</strong>${totals.failedBoth > 0 ? ` · <strong style="color:var(--muc-phu);">${totals.failedBoth} ô khóa</strong>` : ""}</span>
                  </div>
                  <div class="h-[6px] rounded-[6px] overflow-hidden" style="background:var(--vien);">
                    <div class="h-full transition-all" style="width:${overallPct}%;background:var(--lam);"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Single Clear Focal Card: Trạm kế tiếp -->
            ${
              nextStop
                ? (() => {
                    const ne = state.entries[nextStop.id];
                    const oneFail = isTileOneFailed(ne);
                    const failedSlot =
                      ne.playerStatus.p1 === "failed" ? "p1" : "p2";
                    const failedInf = pInfo(failedSlot);
                    const rescueInf = pInfo(otherSlot(failedSlot));
                    return `
              <button type="button" data-open-item="${nextStop.id}" class="w-full text-left px-3.5 py-3 rounded-[6px] flex items-center justify-between gap-3 cursor-pointer" style="background:var(--lam-nhat);border:3px solid var(--lam);">
                <div class="min-w-0 space-y-0.5">
                  <div class="hue-kicker text-xs" style="color:var(--lam);">Trạm kế tiếp · ${activeSite.shortName}</div>
                  <div class="hue-serif text-base font-semibold break-words" style="color:var(--muc);"><span class="tabular-nums">${String(nextStop.order).padStart(2, "0")}</span> · ${nextStop.title}</div>
                  <div class="text-xs break-words" style="color:var(--muc-phu);">${oneFail ? `${esc(failedInf.name)} chưa đạt · Chờ ${esc(rescueInf.name)} cứu ô` : nextStop.subtitle}</div>
                </div>
                <span class="text-xs font-bold shrink-0 px-2.5 py-1.5 rounded-[6px]" style="background:var(--lam);color:var(--the);">Mở →</span>
              </button>
              `;
                  })()
                : ""
            }

            <!-- Di tích & Lịch sử — Clean 2-Column Compact Monument Cards -->
            <section class="space-y-2 pt-1">
              <div class="flex items-baseline justify-between gap-2 pb-1" style="border-bottom:2px solid var(--vien);">
                <button type="button" data-open-section="history" class="hue-kicker text-xs cursor-pointer hover:underline" style="color:var(--muc);">Di tích &amp; Lịch sử</button>
                <span class="text-xs tabular-nums font-bold" style="color:var(--lam);">${histDone}/${histTotal}</span>
              </div>
              <div class="grid grid-cols-2 gap-2">
                ${HISTORICAL_SITES.map((s, idx) => {
                  const sd = s.items.filter(
                    (i) => state.entries[i.id].stampedBy,
                  ).length;
                  const sFailed = s.items.filter((i) =>
                    isTileBothFailed(state.entries[i.id]),
                  ).length;
                  const sp = Math.round((sd / s.items.length) * 100);
                  const sb = totals.bingoMap[`site:${s.id}`] || 0;
                  const spanClass =
                    idx === HISTORICAL_SITES.length - 1 &&
                    HISTORICAL_SITES.length % 2 === 1
                      ? "col-span-2"
                      : "";
                  return `
                    <button type="button" data-jump-site="${s.id}" class="${spanClass} text-left px-3 py-2.5 rounded-[6px] space-y-1.5 cursor-pointer transition-colors" style="background:var(--the);border:2px solid ${sb > 0 ? "var(--muc)" : "var(--vien)"};">
                      <div class="flex items-baseline justify-between gap-1.5">
                        <span class="hue-serif text-sm font-semibold break-words" style="color:var(--muc);">${s.name}</span>
                        <span class="text-xs tabular-nums font-bold shrink-0" style="color:var(--lam);">${sd}/${s.items.length}</span>
                      </div>
                      <div class="h-[4px] rounded-[6px] overflow-hidden" style="background:var(--vien);">
                        <div class="h-full" style="width:${sp}%;background:${sb > 0 ? "var(--muc)" : "var(--lam)"};"></div>
                      </div>
                      ${
                        sb > 0 || sFailed > 0
                          ? `
                        <div class="text-xs font-bold" style="color:${sb > 0 ? "var(--muc)" : "var(--muc-phu)"};">
                          ${sb > 0 ? `${sb} đường Bingo` : `${sFailed} ô khóa`}
                        </div>
                      `
                          : ""
                      }
                    </button>
                  `;
                }).join("")}
              </div>
            </section>

            <!-- 3 Thematic Categories — Crisp Solid Rows -->
            <section class="space-y-2">
              ${[{ id: "architecture" }, { id: "cuisine" }, { id: "lifestyle" }]
                .map(({ id }) => {
                  const cat = EXTRA_CATEGORIES[id];
                  const d = cat.items.filter(
                    (i) => state.entries[i.id].stampedBy,
                  ).length;
                  const p = Math.round((d / cat.items.length) * 100);
                  const b = totals.bingoMap[`cat:${id}`] || 0;
                  return `
                  <button type="button" data-open-section="${id}" class="w-full text-left px-3 py-2.5 rounded-[6px] space-y-1.5 cursor-pointer" style="background:var(--the);border:2px solid var(--vien);">
                    <div class="flex items-baseline justify-between gap-2">
                      <div class="min-w-0">
                        <div class="hue-serif text-base font-semibold" style="color:var(--muc);">${cat.name}</div>
                        <div class="text-xs mt-0.5 break-words" style="color:var(--muc-phu);">${cat.subtitle}</div>
                      </div>
                      <div class="text-right shrink-0">
                        <div class="text-xs tabular-nums font-bold" style="color:var(--lam);">${d}/${cat.items.length}</div>
                        ${b > 0 ? `<div class="text-xs font-bold" style="color:var(--muc);">${b} Bingo</div>` : ""}
                      </div>
                    </div>
                    <div class="h-[4px] rounded-[6px] overflow-hidden" style="background:var(--vien);">
                      <div class="h-full" style="width:${p}%;background:${b > 0 ? "var(--muc)" : "var(--lam)"};"></div>
                    </div>
                  </button>
                `;
                })
                .join("")}
            </section>
          </div>
        `;
  }

  // Screen: Bingo Board & Sequential Walking Route (Men lam Huế)
  function renderBoard() {
    const cfg = getCurrentBoardConfig();
    const { lines, failedCount } = computeGridBingos(
      cfg.items,
      cfg.cols,
      cfg.rows,
    );
    const doneCount = cfg.items.filter(
      (i) => state.entries[i.id].stampedBy,
    ).length;
    const nextStop = cfg.isHistory ? getNextSequentialStop(cfg.site) : null;
    const gridColClass =
      cfg.cols === 4
        ? "grid-cols-4"
        : cfg.cols === 3
          ? "grid-cols-3"
          : "grid-cols-2";

    const winRowMap = new Map();
    const nonRowWinIds = new Set();
    lines.forEach((ln) => {
      if (ln.type === "row") winRowMap.set(ln.idx, ln);
      else ln.ids.forEach((id) => nonRowWinIds.add(id));
    });

    // Slim top row (no duplicate title/size on history boards since dropdown is right below)
    let html = `
          <div class="space-y-2.5 pb-2">
            <div class="flex items-center justify-between gap-2 pb-1.5" style="border-bottom:2px solid var(--vien);">
              <button type="button" id="btnBackToHome" class="text-xs font-bold cursor-pointer hover:underline shrink-0" style="color:var(--lam);">
                ← Trang chủ
              </button>
              ${
                !cfg.isHistory
                  ? `
                <h2 class="hue-serif text-base font-semibold break-words text-center" style="color:var(--muc);">
                  ${cfg.shortName} · <span class="tabular-nums text-sm font-bold" style="color:var(--lam);font-family:'Be Vietnam Pro',sans-serif;">${doneCount}/${cfg.items.length}</span>
                </h2>
              `
                  : ""
              }
              ${
                lines.length > 0
                  ? `
                <span class="text-xs tabular-nums font-bold shrink-0 px-1.5 py-0.5 rounded-[4px]" style="color:var(--the);background:var(--muc);">
                  ${lines.length} Bingo
                </span>
              `
                  : `<span class="shrink-0"></span>`
              }
            </div>
        `;

    // Historical site: 1-row selector + tabs (single source of site name + progress)
    if (cfg.isHistory) {
      html += `
            <div class="relative z-40">
              <button type="button" id="btnSiteDropdown" class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] text-left cursor-pointer" style="background:var(--the);border:2px solid var(--lam);color:var(--muc);">
                <span class="hue-serif text-sm font-semibold break-words">${cfg.site.name}</span>
                <span class="flex items-center gap-1.5 shrink-0">
                  <span class="text-xs font-bold tabular-nums" style="color:var(--lam);font-family:'Be Vietnam Pro',sans-serif;">${doneCount}/${cfg.items.length}</span>
                  <span style="color:var(--lam);">${ICONS.chevDown}</span>
                </span>
              </button>
              ${
                state.dropdownOpen
                  ? `
                <div class="absolute left-0 right-0 mt-1 rounded-[6px] z-50 divide-y overflow-hidden" style="background:var(--the);border:2px solid var(--lam);">
                  ${HISTORICAL_SITES.map((s) => {
                    const sd = s.items.filter(
                      (i) => state.entries[i.id].stampedBy,
                    ).length;
                    const active = s.id === cfg.site.id;
                    return `
                      <button type="button" data-select-site="${s.id}" class="w-full px-3 py-2 text-left flex items-center justify-between gap-2 cursor-pointer" style="background:${active ? "var(--lam-nhat)" : "var(--the)"};border-color:var(--vien);border-left:${active ? "3px solid var(--lam)" : "3px solid transparent"};">
                        <span class="hue-serif text-sm font-semibold break-words" style="color:var(--muc);">${s.name}</span>
                        <span class="text-xs tabular-nums font-bold shrink-0" style="color:var(--lam);">${sd}/${s.items.length}</span>
                      </button>
                    `;
                  }).join("")}
                </div>
              `
                  : ""
              }
            </div>

            <div class="flex items-center gap-5 whitespace-nowrap" style="border-bottom:2px solid var(--vien);">
              <button type="button" data-history-mode="bingo" class="text-xs font-bold pb-1.5 cursor-pointer" style="color:${state.historyViewMode === "bingo" ? "var(--lam)" : "var(--muc-phu)"};border-bottom:${state.historyViewMode === "bingo" ? "3px solid var(--lam)" : "3px solid transparent"};">
                Bảng Bingo
              </button>
              <button type="button" data-history-mode="route" class="text-xs font-bold pb-1.5 cursor-pointer" style="color:${state.historyViewMode === "route" ? "var(--lam)" : "var(--muc-phu)"};border-bottom:${state.historyViewMode === "route" ? "3px solid var(--lam)" : "3px solid transparent"};">
                Lộ trình
              </button>
            </div>
          `;
    } else if (state.activeSection === "cuisine") {
      html += `
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1" style="border-bottom:2px solid var(--vien);">
              ${CUISINE_FILTERS.map((f) => {
                const act = state.cuisineFilter === f.id;
                return `
                  <button type="button" data-cuisine-filter="${f.id}" class="text-xs font-bold pb-1.5 cursor-pointer shrink-0" style="color:${act ? "var(--lam)" : "var(--muc-phu)"};border-bottom:${act ? "3px solid var(--lam)" : "3px solid transparent"};">
                    ${f.label}
                  </button>
                `;
              }).join("")}
            </div>
          `;
    }

    // Winning Bingo Banner for non-row wins (columns / diagonals)
    const nonRowLines = lines.filter((l) => l.type !== "row");
    if (
      nonRowLines.length > 0 &&
      (!cfg.isHistory || state.historyViewMode === "bingo")
    ) {
      html += `
            <div class="flex items-center justify-between gap-2 px-3 py-1.5 rounded-[6px] text-xs font-bold" style="background:var(--muc);color:var(--the);">
              <span>BINGO · ${nonRowLines.map((l) => l.label).join(" · ")}</span>
              <span class="tabular-nums shrink-0">+${nonRowLines.length}</span>
            </div>
          `;
    }

    // Blocked Bingo Lines Bar (when any tile has failed for both players)
    if (
      failedCount > 0 &&
      (!cfg.isHistory || state.historyViewMode === "bingo")
    ) {
      html += `
            <div class="flex items-center justify-between gap-2 px-3 py-1.5 rounded-[6px] text-xs font-semibold" style="background:var(--khoa);border:2px solid var(--vien);color:var(--muc-phu);">
              <span>✕ ${failedCount} ô đã khóa — đường qua ô này không tính Bingo</span>
            </div>
          `;
    }

    // Content: Walking Route Timeline OR Row-Grouped Bingo Grid
    if (cfg.isHistory && state.historyViewMode === "route") {
      html += `
            <div class="space-y-2">
              ${cfg.items
                .map((item) => {
                  const e = state.entries[item.id];
                  const stamped = isTileComplete(e);
                  const bothFailed = isTileBothFailed(e);
                  const oneFailed = isTileOneFailed(e);
                  const inf = stamped ? pInfo(e.stampedBy) : null;
                  const failedSlot = oneFailed
                    ? e.playerStatus.p1 === "failed"
                      ? "p1"
                      : "p2"
                    : null;
                  const failedInf = failedSlot ? pInfo(failedSlot) : null;
                  const rescueInf = failedSlot
                    ? pInfo(otherSlot(failedSlot))
                    : null;
                  const isNext = nextStop && nextStop.id === item.id;
                  let statusText = isNext
                    ? "Trạm kế tiếp · Chạm mở"
                    : "Chưa đối chiếu";
                  let statusColor = isNext ? "var(--lam)" : "var(--muc-phu)";
                  let rowBg = "var(--the)";
                  let rowBorder = "2px solid var(--vien)";
                  if (stamped) {
                    statusText = `Đã đóng ấn · ${esc(inf.name)}`;
                    statusColor = inf.color;
                    rowBg = inf.soft;
                    rowBorder = `2px solid ${inf.border}`;
                  } else if (bothFailed) {
                    statusText = "Đã khóa ô";
                    statusColor = "var(--khoa-chu)";
                    rowBg = "var(--khoa)";
                  } else if (oneFailed) {
                    statusText = `${esc(failedInf.name)} chưa đạt · Chờ ${esc(rescueInf.name)}`;
                    statusColor = "var(--lam)";
                    rowBg = "var(--lam-nhat)";
                    rowBorder = "2px dashed var(--lam)";
                  } else if (isNext) {
                    rowBg = "var(--lam-nhat)";
                    rowBorder = "3px solid var(--lam)";
                  }
                  return `
                  <div class="p-2.5 rounded-[6px] flex items-start gap-2.5" style="background:${rowBg};border:${rowBorder};">
                    <div class="w-7 shrink-0 text-center">
                      <div class="text-xs tabular-nums font-bold" style="color:${bothFailed ? "var(--khoa-chu)" : isNext ? "var(--lam)" : "var(--muc-phu)"};">${String(item.order).padStart(2, "0")}</div>
                    </div>
                    <button type="button" data-open-item="${item.id}" class="flex-1 text-left min-w-0 cursor-pointer space-y-0.5 pr-1">
                      <div class="hue-serif text-sm font-semibold" style="color:${bothFailed ? "var(--khoa-chu)" : "var(--muc)"};">${item.title}</div>
                      <div class="text-xs" style="color:${bothFailed ? "var(--khoa-chu)" : "var(--muc-phu)"};">${item.subtitle}</div>
                      <div class="hue-kicker text-xs" style="color:${statusColor};">${statusText}</div>
                    </button>
                    <button type="button" data-open-item="${item.id}" aria-label="Mở đối chiếu ${item.title}" class="shrink-0 w-10 h-10 flex items-center justify-center rounded-[6px] cursor-pointer" style="border:${stamped || bothFailed ? "0" : "2px solid var(--vien)"};background:${stamped || bothFailed ? "transparent" : "var(--the)"};">
                      ${
                        stamped
                          ? `<span class="seal-ink" style="transform:rotate(${inf.slot === "p1" ? "-9deg" : "7deg"});">${renderSealStamp(inf.slot, inf.name, "w-9 h-9")}</span>`
                          : bothFailed
                            ? renderFailedStampSvg("w-8 h-8")
                            : oneFailed
                              ? `<span class="text-xs font-bold" style="color:var(--lam);">Chờ</span>`
                              : `<span class="text-xs font-bold" style="color:${isNext ? "var(--lam)" : "var(--muc-phu)"};">${isNext ? "→" : "+"}</span>`
                      }
                    </button>
                  </div>
                `;
                })
                .join("")}
            </div>
          `;
    } else {
      // Row-grouped Bingo grid so winning rows get a thick --muc border + solid --muc header bar
      const minH =
        cfg.cols === 4
          ? "min-h-[100px]"
          : cfg.cols === 3
            ? "min-h-[108px]"
            : "min-h-[118px]";
      const renderCell = (item, idx) => {
        const e = state.entries[item.id];
        const stamped = isTileComplete(e);
        const bothFailed = isTileBothFailed(e);
        const oneFailed = isTileOneFailed(e);
        const inf = stamped ? pInfo(e.stampedBy) : null;
        const failedSlot = oneFailed
          ? e.playerStatus.p1 === "failed"
            ? "p1"
            : "p2"
          : null;
        const rescueInf = failedSlot ? pInfo(otherSlot(failedSlot)) : null;
        const isNext = cfg.isHistory && nextStop && nextStop.id === item.id;
        const dimmed =
          state.activeSection === "cuisine" &&
          state.cuisineFilter !== "all" &&
          item.subTag !== state.cuisineFilter;
        const seqNum = String(item.order || idx + 1).padStart(2, "0");

        let stateClass = "bingo-cell";
        if (stamped && inf.slot === "p1") stateClass += " bingo-cell-p1";
        else if (stamped && inf.slot === "p2") stateClass += " bingo-cell-p2";
        else if (bothFailed) stateClass += " bingo-cell-locked";
        else if (oneFailed) stateClass += " bingo-cell-rescue";
        else if (isNext) stateClass += " bingo-cell-next";

        if (
          nonRowWinIds.has(item.id) &&
          !winRowMap.has(Math.floor(idx / cfg.cols))
        ) {
          stateClass += " bingo-cell-win-outline";
        }

        const rot = inf && inf.slot === "p1" ? "-9deg" : "7deg";
        const ownerColor = stamped
          ? inf.color
          : bothFailed
            ? "var(--khoa-chu)"
            : isNext || oneFailed
              ? "var(--lam)"
              : "var(--muc-phu)";
        const titleColor = bothFailed ? "var(--khoa-chu)" : "var(--muc)";
        const numColor = bothFailed
          ? "var(--khoa-chu)"
          : isNext
            ? "var(--lam)"
            : "var(--muc-phu)";

        return `
              <button
                type="button"
                data-open-item="${item.id}"
                class="relative ${stateClass} ${minH} p-2 flex flex-col justify-between text-left cursor-pointer transition-colors min-w-0 overflow-hidden"
                style="opacity:${dimmed ? "0.3" : "1"};"
              >
                <!-- Top Row: Tabular Step Number + Bold Icon -->
                <div class="flex items-start justify-between gap-1 relative z-10">
                  <span class="text-xs tabular-nums font-bold" style="color:${numColor};">${seqNum}</span>
                  ${!stamped && !bothFailed && !oneFailed ? `<span class="shrink-0" style="color:var(--muc-phu);">${ICONS[item.icon].replace('stroke-width="1.4"', 'stroke-width="2"')}</span>` : ""}
                  ${oneFailed ? `<span class="text-xs font-bold" style="color:var(--lam);">✕</span>` : ""}
                </div>

                <!-- Traditional Seal Stamp OR Locked X Stamp -->
                ${
                  stamped
                    ? `
                  <span class="seal-ink seal-press-anim absolute top-1 right-1 z-20" style="--seal-rot:${rot};transform:rotate(${rot});">
                    ${renderSealStamp(inf.slot, inf.name, cfg.cols === 4 ? "w-8 h-8" : "w-10 h-10")}
                  </span>
                `
                    : bothFailed
                      ? `
                  <span class="absolute top-1 right-1 z-20 pointer-events-none" style="transform:rotate(-8deg);">
                    ${renderFailedStampSvg(cfg.cols === 4 ? "w-7 h-7" : "w-8 h-8")}
                  </span>
                `
                      : ""
                }

                <!-- Title & Always-Visible Owner Name (Never replaced with "Bingo") -->
                <div class="relative z-10 space-y-1 mt-6 pb-0.5">
                  <div class="hue-serif ${cfg.cols === 4 ? "text-xs" : "text-sm"} font-semibold break-words" style="color:${titleColor};line-height:1.4;">
                    ${item.title}
                  </div>
                  <div class="text-xs break-words font-bold" style="color:${ownerColor};line-height:1.4;">
                    ${
                      stamped
                        ? state.activeSection === "cuisine" &&
                          (e.ratings?.p1 || e.ratings?.p2)
                          ? `${esc(inf.name)}<br>${e.ratings?.p1 || "–"}★ / ${e.ratings?.p2 || "–"}★`
                          : esc(inf.name)
                        : bothFailed
                          ? "Không đạt"
                          : oneFailed
                            ? `Chờ ${esc(rescueInf.name)}`
                            : isNext
                              ? "Kế tiếp"
                              : ""
                    }
                  </div>
                </div>
              </button>
            `;
      };

      html += `<div class="space-y-1.5">`;
      for (let r = 0; r < cfg.rows; r++) {
        const rowItems = cfg.items.slice(r * cfg.cols, r * cfg.cols + cfg.cols);
        const winRow = winRowMap.get(r);
        if (winRow) {
          html += `
                <div class="bingo-row-win">
                  <div class="bingo-row-badge">
                    <span>BINGO · ${winRow.label.toUpperCase()}</span>
                  </div>
                  <div class="grid ${gridColClass} gap-1.5">
                    ${rowItems.map((item, c) => renderCell(item, r * cfg.cols + c)).join("")}
                  </div>
                </div>
              `;
        } else {
          html += `
                <div class="grid ${gridColClass} gap-1.5">
                  ${rowItems.map((item, c) => renderCell(item, r * cfg.cols + c)).join("")}
                </div>
              `;
        }
      }
      html += `</div>`;
    }

    // Minimal Stamp Legend
    const p1 = pInfo("p1");
    const p2 = pInfo("p2");
    html += `
            <div class="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs font-medium" style="border-top:2px solid var(--vien);color:var(--muc-phu);">
              <div class="flex flex-wrap items-center gap-3">
                <span class="flex items-center gap-1.5"><span class="seal-ink">${renderSealStamp("p1", p1.name, "w-5 h-5", { rough: false })}</span>${esc(p1.name)}</span>
                <span class="flex items-center gap-1.5"><span class="seal-ink">${renderSealStamp("p2", p2.name, "w-5 h-5", { rough: false })}</span>${esc(p2.name)}</span>
              </div>
              <span class="font-medium" style="color:var(--muc-phu);">Chạm vào ô để mở nhiệm vụ</span>
            </div>
          </div>
        `;
    return html;
  }

  // Screen: Onboarding (4 Huế Nam/Nữ Characters)
  function renderOnboarding() {
    const slot = state.editingSlot;
    const p1 = pInfo("p1");
    const p2 = pInfo("p2");
    const curP = state.players[slot];

    return `
          <div class="space-y-4 pb-2">
            <div class="seal-frame-subtle p-4 text-center space-y-1">
              <div class="hue-kicker text-xs" style="color:var(--lam);">Hồ sơ hành trình · 4N3Đ</div>
              <h2 class="hue-serif text-xl font-semibold" style="color:var(--muc);">Chọn Nhân Vật Xứ Huế</h2>
              <p class="text-xs" style="color:var(--muc-phu);">Mỗi người mang một dấu triện riêng</p>
            </div>

            <div class="grid grid-cols-2 rounded-[6px] overflow-hidden" style="border:2px solid var(--vien);background:var(--the);">
              ${["p1", "p2"]
                .map((sl, idx) => {
                  const inf = pInfo(sl);
                  const act = slot === sl;
                  return `
                  <button type="button" data-edit-slot="${sl}" class="py-2.5 px-2 flex items-center gap-2 text-left cursor-pointer" style="background:${act ? inf.soft : "var(--the)"};border-right:${idx === 0 ? "2px solid var(--vien)" : "0"};border-bottom:${act ? `3px solid ${inf.color}` : "3px solid transparent"};">
                    <span class="w-9 h-9 rounded-[6px] shrink-0 overflow-hidden" style="border:2px solid ${inf.color};">${inf.char.svg}</span>
                    <div class="min-w-0">
                      <div class="hue-kicker text-xs" style="color:${inf.color};">${sl === "p1" ? "Người thứ nhất" : "Người thứ hai"}</div>
                      <div class="hue-serif text-sm font-semibold break-words" style="color:var(--muc);">${esc(inf.name)}</div>
                    </div>
                  </button>
                `;
                })
                .join("")}
            </div>

            <div class="space-y-1">
              <label for="charNameInput" class="hue-kicker text-xs block" style="color:var(--muc);">Tên khắc trên ấn (${slot === "p1" ? "ấn tròn đỏ son" : "ấn vuông men lam"})</label>
              <input id="charNameInput" type="text" maxlength="14" value="${esc(curP.name)}" class="journal-input w-full py-1.5 text-sm font-medium" />
            </div>

            <div class="grid grid-cols-2 gap-2">
              ${CHARACTERS.map((ch) => {
                const sel = curP.charId === ch.id;
                const inf = pInfo(slot);
                return `
                  <button type="button" data-pick-char="${ch.id}" class="relative p-3 text-left cursor-pointer space-y-2 rounded-[6px]" style="background:${sel ? inf.soft : "var(--the)"};border:2px solid ${sel ? inf.color : "var(--vien)"};">
                    ${sel ? `<div class="absolute top-1.5 right-1.5 seal-ink">${renderSealStamp(slot, curP.name, "w-7 h-7", { rough: false })}</div>` : ""}
                    <div class="w-14 h-14 rounded-[6px] overflow-hidden" style="border:2px solid ${sel ? inf.color : "var(--vien)"};">${ch.svg}</div>
                    <div>
                      <div class="hue-serif text-sm font-semibold" style="color:var(--muc);line-height:1.4;">${ch.title}</div>
                      <div class="text-xs mt-0.5" style="color:var(--muc-phu);line-height:1.4;">${ch.subtitle}</div>
                    </div>
                  </button>
                `;
              }).join("")}
            </div>

            <button type="button" id="btnEnterHome" class="w-full py-3 rounded-[6px] text-xs font-bold cursor-pointer" style="background:var(--lam);color:var(--the);border:2px solid var(--lam);">
              Mở sổ ấn (${esc(p1.name)} &amp; ${esc(p2.name)}) →
            </button>
            ${
              Object.values(state.entries).some(
                (e) =>
                  e.stampedBy ||
                  e.playerStatus.p1 !== "pending" ||
                  e.playerStatus.p2 !== "pending" ||
                  e.ratings ||
                  Object.keys(e.notes).length,
              )
                ? `<button type="button" id="btnResetTrial" class="w-full py-2 text-xs font-bold" style="color:var(--muc-phu)">Đặt lại chuyến thử</button>`
                : ""
            }

          </div>
        `;
  }

  // Screen: Codex (Sổ Tay Cố Đô)
  function renderCodex() {
    const kings = [
      {
        sid: "minh-mang",
        name: "Minh Mạng",
        tomb: "Hiếu Lăng · 1840–1843",
        trait:
          "Trục Thần Đạo đối xứng tuyệt đối trái – phải, rừng thông và hồ Tân Nguyệt bao bọc uy nghiêm.",
      },
      {
        sid: "tu-duc",
        name: "Tự Đức",
        tomb: "Khiêm Lăng · 1864–1867",
        trait:
          "Đường cong ôm hồ sen như công viên thiền; gần 50 công trình đều mang chữ 'Khiêm'.",
      },
      {
        sid: "khai-dinh",
        name: "Khải Định",
        tomb: "Ứng Lăng · 1920–1931",
        trait:
          "Bê tông cốt thép châu Âu bên ngoài nhưng nội thất khảm sành sứ rực rỡ suốt 11 năm.",
      },
    ];
    const curDict = DICTIONARY_TABS[state.dictTab];

    return `
          <div class="space-y-4 pb-2">
            <div class="pb-2" style="border-bottom:2px solid var(--muc);">
              <div class="hue-kicker text-xs" style="color:var(--lam);">Tư liệu lữ hành</div>
              <h2 class="hue-serif text-xl font-semibold" style="color:var(--muc);">Sổ Tay Cố Đô</h2>
            </div>

            <div class="space-y-2">
              ${kings
                .map((k) => {
                  const s = HISTORICAL_SITES.find((x) => x.id === k.sid);
                  const done = s.items.filter(
                    (i) => state.entries[i.id].stampedBy,
                  ).length;
                  return `
                  <button type="button" data-jump-site="${k.sid}" class="w-full text-left p-3 rounded-[6px] cursor-pointer space-y-1" style="background:var(--the);border:2px solid var(--vien);">
                    <div class="flex items-baseline justify-between gap-2">
                      <span class="hue-kicker text-xs tabular-nums" style="color:var(--muc-phu);">${k.tomb}</span>
                      <span class="text-xs tabular-nums font-bold" style="color:var(--lam);">${done}/${s.items.length}</span>
                    </div>
                    <div class="hue-serif text-base font-semibold" style="color:var(--muc);">Vua ${k.name}</div>
                    <p class="text-xs" style="color:var(--muc-phu);line-height:1.4;">${done >= 1 ? k.trait : "Đóng ấn ít nhất 1 trạm để mở ghi chép này."}</p>
                  </button>
                `;
                })
                .join("")}
            </div>

            <div class="space-y-2.5">
              <div class="hue-kicker text-xs" style="color:var(--muc);">Từ điển nhanh nét Huế</div>
              <div class="flex items-center gap-5" style="border-bottom:2px solid var(--vien);">
                ${Object.entries(DICTIONARY_TABS)
                  .map(([dk, dv]) => {
                    const act = state.dictTab === dk;
                    return `<button type="button" data-dict-tab="${dk}" class="text-xs font-bold pb-1.5 cursor-pointer" style="color:${act ? "var(--lam)" : "var(--muc-phu)"};border-bottom:${act ? "3px solid var(--lam)" : "3px solid transparent"};">${dv.label}</button>`;
                  })
                  .join("")}
              </div>
              <div class="space-y-2">
                ${curDict.entries
                  .map(
                    (en) => `
                  <div class="p-3 rounded-[6px] space-y-0.5" style="background:var(--the);border:2px solid var(--vien);">
                    <div class="hue-serif text-sm font-semibold" style="color:var(--muc);">${en.term}</div>
                    <p class="text-xs" style="color:var(--muc-phu);line-height:1.4;">${en.desc}</p>
                  </div>
                `,
                  )
                  .join("")}
              </div>
            </div>
          </div>
        `;
  }

  // Screen: Seals & Sắc Phong
  function renderSeals() {
    const totals = getTotals();
    const p1 = pInfo("p1");
    const p2 = pInfo("p2");
    const diplomas = getDiplomas();

    const breakdown = [
      {
        label: "5 khu di tích",
        items: HISTORICAL_SITES.flatMap((s) => s.items),
      },
      { label: "Kiến trúc", items: EXTRA_CATEGORIES.architecture.items },
      { label: "Ẩm thực", items: EXTRA_CATEGORIES.cuisine.items },
      { label: "Nhịp sống", items: EXTRA_CATEGORIES.lifestyle.items },
    ];

    return `
          <div class="space-y-4 pb-2">
            <div class="seal-frame-subtle p-3.5 space-y-3">
              <div class="text-center">
                <div class="hue-kicker text-xs" style="color:var(--lam);">Ấn triện song hành</div>
                <h2 class="hue-serif text-lg font-semibold mt-0.5" style="color:var(--muc);">Sắc Phong 2 Người</h2>
              </div>
              <div class="grid grid-cols-2 divide-x pt-3" style="border-top:2px solid var(--vien);border-color:var(--vien);">
                ${[p1, p2]
                  .map((inf) => {
                    const failCount =
                      inf.slot === "p1" ? totals.p1Failed : totals.p2Failed;
                    return `
                  <div class="px-2 flex flex-col items-center text-center gap-1.5" style="border-color:var(--vien);">
                    <div class="flex items-center gap-1.5">
                      <span class="w-10 h-10 rounded-[6px] overflow-hidden" style="border:2px solid ${inf.color};">${inf.char.svg}</span>
                      <span class="seal-ink" style="transform:rotate(${inf.slot === "p1" ? "-9deg" : "7deg"});">${renderSealStamp(inf.slot, inf.name, "w-9 h-9")}</span>
                    </div>
                    <div class="hue-serif text-sm font-semibold" style="color:var(--muc);">${esc(inf.name)}</div>
                    <div class="text-xs tabular-nums font-bold" style="color:${inf.color};">${inf.slot === "p1" ? totals.p1 : totals.p2} ấn · ${failCount} chưa đạt</div>
                  </div>
                `;
                  })
                  .join("")}
              </div>
            </div>

            <div class="space-y-2 pb-2" style="border-bottom:2px solid var(--vien);">
              <div class="hue-kicker text-xs" style="color:var(--muc);">Tiến độ theo mảng</div>
              ${breakdown
                .map((b) => {
                  const c = b.items.filter(
                    (i) => state.entries[i.id].stampedBy,
                  ).length;
                  const w = Math.round((c / b.items.length) * 100);
                  return `
                  <div class="space-y-1">
                    <div class="flex justify-between text-xs"><span class="font-medium" style="color:var(--muc);">${b.label}</span><span class="tabular-nums font-semibold" style="color:var(--muc-phu);">${c}/${b.items.length}</span></div>
                    <div class="h-[6px] rounded-[6px] overflow-hidden" style="background:var(--vien);"><div class="h-full" style="width:${w}%;background:var(--lam);"></div></div>
                  </div>
                `;
                })
                .join("")}
            </div>

            <div class="space-y-2">
              <div class="flex items-baseline justify-between">
                <span class="hue-kicker text-xs" style="color:var(--muc);">Danh hiệu hành trình</span>
                <span class="text-xs tabular-nums font-bold" style="color:var(--lam);">${diplomas.filter((d) => d.unlocked).length}/6</span>
              </div>
              <div class="space-y-2">
                ${diplomas
                  .map(
                    (d) => `
                  <button type="button" data-open-diploma="${d.id}" class="w-full p-2.5 rounded-[6px] text-left flex items-center justify-between gap-2 cursor-pointer" style="background:${d.unlocked ? "var(--the)" : "var(--khoa)"};border:2px solid ${d.unlocked ? "var(--vien)" : "var(--vien)"};">
                    <div class="min-w-0">
                      <div class="hue-serif text-sm font-semibold" style="color:${d.unlocked ? "var(--muc)" : "var(--muc-phu)"};">${d.title}</div>
                      <div class="text-xs break-words" style="color:var(--muc-phu);">${d.unlocked ? d.rank : d.req}</div>
                    </div>
                    ${
                      d.unlocked
                        ? `<span class="seal-ink -rotate-6 shrink-0">${renderSealStamp("cert", "ĐẠT", "w-8 h-8")}</span>`
                        : `<span class="text-xs font-bold shrink-0 px-2 py-0.5 rounded-[4px]" style="color:var(--muc-phu);border:2px solid var(--vien);background:var(--the);">Khóa</span>`
                    }
                  </button>
                `,
                  )
                  .join("")}
              </div>
            </div>
          </div>
        `;
  }

  // Screen: Recap (Hồi Ký 4N3Đ)
  function renderRecap() {
    const totals = getTotals();
    const p1 = pInfo("p1");
    const p2 = pInfo("p2");
    const personal = ALL_ITEMS.filter(({ item }) => state.entries[item.id].notes[state.activePlayer]?.trim());
    const topFood = EXTRA_CATEGORIES.cuisine.items
      .map((i) => {
        const e = state.entries[i.id];
        const vs = [e.ratings?.p1, e.ratings?.p2].filter(Boolean);
        return {
          item: i,
          avg: vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : 0,
        };
      })
      .filter((x) => x.avg > 0)
      .sort((a, b) => b.avg - a.avg);

    return `
          <div class="space-y-4 pb-2">
            ${state.online?`<button id="btnAlbum" class="w-full p-2 rounded-[6px] text-sm font-bold" style="border:2px solid var(--vien);color:var(--lam);">Ảnh kỷ niệm · ${totals.photoCount} ảnh${state.waiting?" · "+state.waiting+" chờ gửi":""}</button>`:""}
            <div class="seal-frame-subtle p-4 text-center space-y-2.5">
              <div class="hue-kicker text-xs" style="color:var(--lam);">Hồi ký Cố đô · 4N3Đ</div>
              <h2 class="hue-serif text-xl font-semibold" style="color:var(--muc);">${esc(p1.name)} &amp; ${esc(p2.name)} ở Huế</h2>
              <div class="grid grid-cols-3 py-2 text-xs divide-x" style="border-top:2px solid var(--vien);border-bottom:2px solid var(--vien);border-color:var(--vien);">
                <div style="border-color:var(--vien);"><div class="tabular-nums font-bold text-sm" style="color:var(--muc);">${totals.done}/${totals.total}</div><div style="color:var(--muc-phu);">Dấu ấn</div></div>
                <div style="border-color:var(--vien);"><div class="tabular-nums font-bold text-sm" style="color:var(--do-son);">${totals.totalBingos}</div><div style="color:var(--muc-phu);">Bingo</div></div>
                <div style="border-color:var(--vien);"><div class="tabular-nums font-bold text-sm" style="color:var(--lam);">${totals.photoCount}</div><div style="color:var(--muc-phu);">Ảnh ghim</div></div>
              </div>
            </div>

            <div class="space-y-2">
              <div class="hue-kicker text-xs" style="color:var(--muc);">Bưu thiếp kỷ niệm</div>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" data-open-item="dn-02" class="cursor-pointer block rounded-[6px] overflow-hidden" style="background:var(--the);border:2px solid var(--vien);">
                  <svg viewBox="0 0 180 96" class="w-full h-24 block" role="img" aria-label="Bưu thiếp Ngọ Môn">
                    <rect width="180" height="96" fill="var(--lam-nhat)"/>
                    <circle cx="146" cy="20" r="10" fill="var(--the)" stroke="var(--lam)" stroke-width="1.5"/>
                    <!-- Lầu Ngũ Phụng (2 tầng mái) -->
                    <polygon points="44,31 90,19 136,31" fill="var(--muc)"/>
                    <polygon points="70,31 90,22 110,31" fill="var(--lam)"/>
                    <rect x="52" y="31" width="76" height="8" fill="var(--the)" stroke="var(--muc)" stroke-width="1"/>
                    <polygon points="28,48 42,38 138,38 152,48" fill="var(--muc)"/>
                    <!-- Nền đài Ngọ Môn mở 5 lối đi -->
                    <rect x="16" y="48" width="148" height="24" fill="var(--lam)"/>
                    <!-- 2 cửa vòm Dịch môn ngoài cùng -->
                    <path d="M34 72 V61 a5 5 0 0 1 10 0 V72 Z" fill="var(--muc)"/>
                    <path d="M136 72 V61 a5 5 0 0 1 10 0 V72 Z" fill="var(--muc)"/>
                    <!-- 2 cửa Giáp môn thẳng hai bên -->
                    <rect x="65" y="57" width="10" height="15" fill="var(--muc)"/>
                    <rect x="105" y="57" width="10" height="15" fill="var(--muc)"/>
                    <!-- Cửa Ngọ Môn chính giữa -->
                    <rect x="83" y="55" width="14" height="17" fill="var(--do-son)"/>
                    <rect y="72" width="180" height="24" fill="var(--muc)"/>
                    <text x="10" y="88" fill="var(--the)" font-size="12" font-family="'Source Serif 4 Variable', Georgia, serif">Ngọ Môn · Đại Nội</text>
                  </svg>
                </button>
                <button type="button" data-open-item="cu-01" class="cursor-pointer block rounded-[6px] overflow-hidden" style="background:var(--the);border:2px solid var(--vien);">
                  <svg viewBox="0 0 180 96" class="w-full h-24 block" role="img" aria-label="Bưu thiếp Bún bò Huế">
                    <rect width="180" height="96" fill="var(--lam-nhat)"/>
                    <path d="M36 44 Q90 88 144 44 Z" fill="var(--lam)"/>
                    <ellipse cx="90" cy="44" rx="54" ry="14" fill="var(--the)" stroke="var(--muc)" stroke-width="1.5"/>
                    <ellipse cx="90" cy="44" rx="46" ry="10" fill="var(--do-nhat)"/>
                    <circle cx="72" cy="43" r="6" fill="var(--do-son)"/>
                    <circle cx="106" cy="42" r="5.5" fill="var(--lam)"/>
                    <text x="10" y="88" fill="var(--muc)" font-size="12" font-family="'Source Serif 4 Variable', Georgia, serif">Bún bò Huế · 5★</text>
                  </svg>
                </button>
              </div>
            </div>

            <div class="space-y-2">
              <div class="hue-kicker text-xs" style="color:var(--muc);">Vị Huế được chấm cao</div>
              <div class="space-y-1.5">
                ${topFood
                  .slice(0, 3)
                  .map(
                    (x, idx) => `
                  <button type="button" data-open-item="${x.item.id}" class="w-full px-3 py-2 rounded-[6px] flex items-center justify-between text-xs" style="background:var(--the);border:2px solid var(--vien);">
                    <span class="hue-serif font-semibold" style="color:var(--muc);"><span class="tabular-nums">0${idx + 1}.</span> ${x.item.title}</span>
                    <span class="tabular-nums font-bold" style="color:var(--lam);">${x.avg.toFixed(1)}★</span>
                  </button>
                `,
                  )
                  .join("")}
              </div>
            </div>

            <button type="button" id="btnSavePostcard" class="w-full py-2.5 rounded-[6px] text-xs font-bold cursor-pointer" style="background:var(--lam);color:var(--the);border:2px solid var(--lam);">
              Lưu bưu thiếp Hồi ký
            </button>
            ${personal.length ? `<section class="space-y-2 text-xs">
              <h3 class="hue-kicker">Ghi chú riêng của ${esc(pInfo(state.activePlayer).name)}</h3>
              ${personal.map(({item,groupName}) => `
                <button type="button" data-open-item="${item.id}" class="block w-full text-left p-3 rounded-[6px]" style="border:2px solid var(--vien);background:var(--the);">
                  <strong class="block" style="color:var(--lam);">${esc(groupName)} · ${esc(item.title)}</strong>
                  ${esc(state.entries[item.id].notes[state.activePlayer])}
                </button>`).join("")}
            </section>` : ""}
          </div>
        `;
  }
  function renderSheetContent(itemId) {
    const meta = findMeta(itemId);
    const e = state.entries[itemId];
    if (!meta || !e) return;
    const { item, groupType, groupId, groupName } = meta;
    const isSite = groupType === "history";
    const site = isSite ? HISTORICAL_SITES.find((s) => s.id === groupId) : null;
    const nextInSite = site
      ? site.items.find(
          (x) => x.order > item.order && !isTileResolved(state.entries[x.id]),
        )
      : null;

    const cur = state.activePlayer;
    const other = otherSlot(cur);
    const curInf = pInfo(cur);
    const otherInf = pInfo(other);
    const stamped = isTileComplete(e);
    const bothFailed = isTileBothFailed(e);
    const inf = stamped ? pInfo(e.stampedBy) : null;
    const curStatus = e.playerStatus[cur];
    const otherStatus = e.playerStatus[other];
    const isReviewing = !stamped && !bothFailed && curStatus === "reviewing";
    const isCurFailed = !stamped && curStatus === "failed";
    const isPendingConfirmFail =
      state.pendingFailConfirm === `${itemId}:${cur}`;

    const noteSlot = cur;
    const draftKey = `${itemId}:${noteSlot}`;
    const savedNote = e.notes[noteSlot] || "";
    const draftVal =
      state.draftObs[draftKey] !== undefined
        ? state.draftObs[draftKey]
        : savedNote;
    const chosenQuiz = state.quizAnswers[itemId];

    const microHeader = isSite
      ? `${groupName} · Trạm ${String(item.order).padStart(2, "0")}`
      : groupName;

    const rot = inf && inf.slot === "p1" ? "-9deg" : "7deg";

    let badgeText = "Chưa đối chiếu";
    let badgeStyle =
      "color:var(--muc-phu);border:2px solid var(--vien);background:var(--nen);";
    if (stamped) {
      badgeText = `Đã đóng ấn · ${esc(inf.name)}`;
      badgeStyle = `color:${inf.color};border:2px solid ${inf.border};background:${inf.soft};`;
    } else if (bothFailed) {
      badgeText = "Không hoàn thành · Khóa ô";
      badgeStyle =
        "color:var(--muc-phu);border:2px solid var(--vien);background:var(--khoa);";
    } else if (isCurFailed) {
      badgeText = `${esc(curInf.name)} chưa đạt · Chờ ${esc(otherInf.name)}`;
      badgeStyle =
        "color:var(--lam);border:2px dashed var(--lam);background:var(--lam-nhat);";
    } else if (isReviewing) {
      badgeText = `Đang đối chiếu · ${esc(curInf.name)}`;
      badgeStyle =
        "color:var(--the);border:2px solid var(--lam);background:var(--lam);";
    } else if (otherStatus === "failed") {
      badgeText = `Lượt cứu ô · Chờ ${esc(curInf.name)}`;
      badgeStyle =
        "color:var(--lam);border:2px dashed var(--lam);background:var(--lam-nhat);";
    }

    const renderAnswerKeyList = () => `
          <ul class="space-y-1.5 pt-1.5" style="border-top:2px solid var(--vien);">
            ${(item.answerKey || [])
              .map(
                ([label, val]) => `
              <li class="flex items-start gap-2 text-xs" style="color:var(--muc);line-height:1.4;">
                <span class="shrink-0 mt-0.5" style="color:var(--lam);">${ICONS.check}</span>
                <span><strong>${esc(label)}:</strong> ${esc(val)}</span>
              </li>
            `,
              )
              .join("")}
          </ul>
        `;

    const renderNoteRow = (allowEdit) => {
      if (allowEdit && state.editingNoteId === itemId) {
        return `
              <div class="space-y-1.5">
                <input id="sheetObsInput" maxlength="1000" type="text" value="${esc(draftVal)}" placeholder="Ghi nhanh điều bạn thấy..." class="journal-input w-full py-1 text-xs" />
                <div class="flex justify-end gap-2">
                  <button type="button" id="btnCancelEditNote" class="text-xs px-2 py-1 cursor-pointer" style="color:var(--muc-phu);">Hủy</button>
                  <button type="button" id="btnSaveEditedNote" class="text-xs font-bold px-2.5 py-1 rounded-[6px] cursor-pointer" style="border:2px solid var(--lam);color:var(--lam);background:var(--the);">Lưu ghi chú</button>
                </div>
              </div>
            `;
      }
      const ownerLabel = esc(curInf.name);
      return `
            <div class="flex items-start justify-between gap-2 text-xs" style="line-height:1.4;">
              <span style="color:var(--muc);">
                ${
                  savedNote
                    ? `<span class="font-bold" style="color:var(--muc-phu);">${stamped ? `${ownerLabel} đã ghi:` : `Bạn (${ownerLabel}) đã ghi:`}</span> “${esc(savedNote)}”`
                    : `<span style="color:var(--muc-phu);">${stamped ? "Không có ghi chú — đã đối chiếu trực tiếp tại chỗ." : `Đối chiếu với đáp án bạn (${ownerLabel}) vừa nghĩ trong đầu:`}</span>`
                }
              </span>
              ${allowEdit ? `<button type="button" id="btnEditNote" class="text-xs font-bold underline shrink-0 cursor-pointer" style="color:var(--lam);">${savedNote ? "Sửa" : "Thêm ghi chú"}</button>` : ""}
            </div>
          `;
    };

    let step02Html = "";
    if (stamped && (curStatus === "pending" || curStatus === "reviewing")) {
      step02Html = `<p class="text-xs font-bold">${esc(inf.name)} đã đóng ấn hoàn thành ô này</p>${renderNoteRow(true)}`;
    } else if (stamped) {
      step02Html = `
            <div class="px-3 py-2.5 space-y-2 rounded-[6px]" style="background:var(--nen);border:2px solid var(--vien);border-left:4px solid var(--lam);">
              <div class="hue-kicker text-xs" style="color:var(--lam);">Đáp án chuẩn tại hiện trường</div>
              ${renderNoteRow(true)}
              ${renderAnswerKeyList()}
            </div>
            <div>
              ${
                e.stampedBy === cur && !state.online
                  ? `
                <button type="button" data-action="reset-tile" class="w-full py-2 px-4 rounded-[6px] flex items-center justify-center gap-2 cursor-pointer" style="background:var(--the);border:2px solid var(--vien);color:var(--muc-phu);">
                  ${renderButtonSealIcon(inf.slot, inf.color)}
                  <span class="text-xs font-bold">Gỡ ấn &amp; đặt lại ô</span>
                </button>
              `
                  : `
                <div class="py-2 px-3 rounded-[6px] text-center text-xs font-medium" style="border:2px solid var(--vien);color:var(--muc-phu);background:var(--nen);">
                  ${esc(inf.name)} đã đóng ấn hoàn thành ô này
                </div>
              `
              }
            </div>
          `;
    } else if (isReviewing) {
      step02Html = `
            <div class="px-3 py-2.5 space-y-2 rounded-[6px]" style="background:var(--nen);border:2px solid var(--vien);border-left:4px solid var(--lam);">
              <div class="hue-kicker text-xs" style="color:var(--lam);">Đáp án chuẩn tại hiện trường</div>
              ${renderNoteRow(true)}
              ${renderAnswerKeyList()}
            </div>

            ${
              !isPendingConfirmFail
                ? `
              <div class="space-y-2 pt-1">
                <button type="button" data-action="confirm-pass" class="stamp-cta w-full py-3 px-4 flex items-center justify-center gap-2 cursor-pointer" style="background:${curInf.color};border-color:${curInf.color};">
                  ${renderButtonSealIcon(curInf.slot, "var(--the)")}
                  <span class="text-xs font-bold">Đúng rồi · Đóng ấn (${esc(curInf.name)})</span>
                </button>
                <button type="button" data-action="request-fail" class="w-full py-2.5 px-4 rounded-[6px] text-xs font-bold cursor-pointer" style="background:var(--the);border:2px solid var(--muc-phu);color:var(--muc-phu);">
                  ✕ Chưa đúng · Không đóng ấn
                </button>
              </div>
            `
                : `
              <div class="p-3 space-y-2.5 rounded-[6px]" style="background:var(--do-nhat);border:2px solid var(--do-son);">
                <div class="hue-serif text-sm font-semibold" style="color:var(--do-son);">Xác nhận ${esc(curInf.name)} không hoàn thành ô này?</div>
                <p class="text-xs" style="color:var(--muc);line-height:1.4;">
                  ${
                    otherStatus === "failed"
                      ? `Cả ${esc(otherInf.name)} và ${esc(curInf.name)} đều không hoàn thành. Ô này sẽ bị khóa và các đường Bingo đi qua đây không thể hoàn thành.`
                      : `${esc(curInf.name)} sẽ không đóng ấn ở ô này. ${esc(otherInf.name)} vẫn còn 1 lượt để cứu ô Bingo.`
                  }
                </p>
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" data-action="confirm-fail" class="py-2 px-2.5 rounded-[6px] text-xs font-bold cursor-pointer" style="background:var(--muc);color:var(--the);">
                    Xác nhận không hoàn thành
                  </button>
                  <button type="button" data-action="cancel-fail" class="py-2 px-2.5 rounded-[6px] text-xs font-bold cursor-pointer" style="background:var(--the);border:2px solid var(--vien);color:var(--muc);">
                    Quay lại đối chiếu
                  </button>
                </div>
              </div>
            `
            }
          `;
    } else if (isCurFailed || bothFailed) {
      step02Html = `
            ${
              bothFailed
                ? `
              <div class="px-3 py-2.5 space-y-1 rounded-[6px]" style="background:var(--khoa);border:2px solid var(--vien);">
                <div class="hue-serif text-sm font-semibold" style="color:var(--muc);">Ô này đã khóa (Cả hai chưa đạt)</div>
                <p class="text-xs" style="color:var(--muc-phu);line-height:1.4;">
                  Cả ${esc(pInfo("p1").name)} và ${esc(pInfo("p2").name)} đều chưa hoàn thành. Ô này đã bị khóa — các đường Bingo đi qua đây không thể hoàn thành.
                </p>
              </div>
            `
                : `
              <div class="px-3 py-2.5 space-y-2 rounded-[6px]" style="background:var(--lam-nhat);border:2px dashed var(--lam);">
                <div class="hue-serif text-sm font-semibold" style="color:var(--muc);">${esc(curInf.name)} chưa hoàn thành ô này</div>
                <p class="text-xs" style="color:var(--muc-phu);line-height:1.4;">
                  ${esc(otherInf.name)} vẫn còn 1 lượt quan sát &amp; đối chiếu để cứu ô Bingo này.
                </p>
                ${
                  state.canSwitch
                    ? `<button type="button" data-action="switch-to-other" class="w-full py-2 px-3 rounded-[6px] text-xs font-bold cursor-pointer" style="border:2px solid var(--lam);color:var(--lam);background:var(--the);">
                  Chuyển sang máy ${esc(otherInf.name)} để cứu ô này →
                </button>`
                    : ""
                }
              </div>
            `
            }
            <div class="px-3 py-2.5 space-y-2 rounded-[6px]" style="background:var(--nen);border:2px solid var(--vien);border-left:4px solid var(--lam);">
              <div class="hue-kicker text-xs" style="color:var(--lam);">Đáp án chuẩn tại hiện trường</div>
              ${renderNoteRow(true)}
              ${renderAnswerKeyList()}
            </div>
            ${state.online?"":`<button type="button" data-action="reset-tile" class="w-full py-2 px-3 rounded-[6px] text-xs font-bold cursor-pointer" style="background:var(--the);border:2px solid var(--vien);color:var(--muc-phu);">
              Đặt lại ô này
            </button>`}
          `;
    } else {
      // STRICT ANTI-SPOILER LOCK: pending player sees neither answerKey nor decode!
      step02Html = `
            <div class="pl-3 py-1 flex items-start gap-2 text-xs" style="border-left:3px solid var(--vien);color:var(--muc-phu);line-height:1.4;">
              ${ICONS.lock}
              <span>Quan sát tại hiện trường (ghi nhanh hoặc giữ đáp án trong đầu), sau đó bấm Mở đáp án để tự đối chiếu.</span>
            </div>
          `;
    }

    const showDecode = curStatus === "passed" || curStatus === "failed";
    return `
          <!-- Clean Editorial Header -->
          <div class="relative pb-3 pr-10 space-y-1.5" style="border-bottom:2px solid var(--vien);">
            <button type="button" id="btnCloseSheet" aria-label="Đóng thẻ" class="absolute top-0 right-0 w-7 h-7 rounded-[6px] flex items-center justify-center text-xs font-bold cursor-pointer" style="background:var(--nen);border:2px solid var(--vien);color:var(--muc);z-index:25;">
              ✕
            </button>
            <div class="flex flex-wrap items-center gap-2 pt-0.5">
              <span class="hue-kicker text-xs" style="color:var(--muc-phu);">${microHeader}</span>
              <span class="hue-kicker text-xs px-2 py-0.5 rounded-[4px]" style="${badgeStyle}">
                ${badgeText}
              </span>
            </div>
            <h3 class="hue-serif text-xl font-semibold" style="color:var(--muc);">
              ${item.title}
            </h3>
            <p class="text-xs" style="color:var(--muc-phu);">${item.subtitle}</p>
            ${
              stamped
                ? `
              <span class="seal-ink seal-press-anim absolute bottom-1.5 right-9 z-20" style="--seal-rot:${rot};transform:rotate(${rot});">
                ${renderSealStamp(inf.slot, inf.name, "w-12 h-12")}
              </span>
            `
                : bothFailed
                  ? `
              <span class="absolute bottom-1.5 right-9 z-20 pointer-events-none" style="transform:rotate(-8deg);">
                ${renderFailedStampSvg("w-11 h-11")}
              </span>
            `
                  : ""
            }
          </div>

          <!-- Step 01: Observation Puzzle -->
          <section class="space-y-2.5">
            <div class="hue-kicker text-xs" style="color:var(--lam);">Quan sát tại chỗ</div>
            <p class="text-sm" style="color:var(--muc);line-height:1.45;">${esc(item.spot)}</p>

            ${
              !stamped && !bothFailed && curStatus === "pending"
                ? `
              ${
                otherStatus === "failed"
                  ? `
                <div class="px-3 py-2 text-xs rounded-[6px]" style="background:var(--lam-nhat);border:2px dashed var(--lam);color:var(--muc);line-height:1.4;">
                  Lượt cứu ô: <strong>${esc(otherInf.name)}</strong> chưa hoàn thành — nếu <strong>${esc(curInf.name)}</strong> quan sát đúng và đóng ấn, ô Bingo này vẫn được tính.
                </div>
              `
                  : ""
              }
              <input id="sheetObsInput" maxlength="1000" type="text" value="${esc(draftVal)}" placeholder="Ghi nhanh điều bạn thấy (hoặc giữ đáp án trong đầu)..." class="journal-input w-full py-1.5 text-sm" />
              <button type="button" data-action="reveal-answer" class="w-full py-3 px-4 rounded-[6px] text-xs font-bold cursor-pointer" style="background:var(--lam);border:2px solid var(--lam);color:var(--the);">
                Mở đáp án để đối chiếu (${esc(curInf.name)})
              </button>
            `
                : ""
            }
          </section>

          <!-- Step 02: Compare & Verdict (STRICTLY LOCKED while pending) -->
          <section class="pt-3 space-y-2.5" style="border-top:2px solid var(--vien);">
            <div class="hue-kicker text-xs" style="color:${stamped || isReviewing ? "var(--lam)" : "var(--muc-phu)"};">Đối chiếu đáp án</div>
            ${step02Html}
          </section>

          <!-- Step 03: Historical Decode (ONLY after stamped or failed — NEVER during pending/reviewing!) -->
          ${
            showDecode
              ? `
            <section class="pt-3 space-y-2" style="border-top:2px solid var(--vien);">
              <div class="hue-kicker text-xs" style="color:var(--muc);">Giải mã câu chuyện</div>
              <div class="space-y-1">
                <div class="text-xs font-bold" style="color:var(--lam);">Vì sao lại như vậy?</div>
                <p class="text-sm pl-3" style="color:var(--muc);border-left:3px solid var(--lam);line-height:1.45;">${esc(item.decode)}</p>
              </div>
              ${
                stamped && item.quiz
                  ? `
                <div class="pt-2.5 space-y-2" style="border-top:2px solid var(--vien);">
                  <div class="flex items-center justify-between">
                    <span class="hue-kicker text-xs" style="color:var(--lam);">Câu hỏi nhanh 2 người</span>
                    ${chosenQuiz !== undefined ? `<button type="button" id="btnRetryQuiz" class="text-xs font-semibold underline cursor-pointer" style="color:var(--muc-phu);">Thử lại</button>` : ""}
                  </div>
                  <p class="text-xs font-semibold" style="color:var(--muc);line-height:1.4;">${item.quiz.q}</p>
                  <div class="space-y-1.5">
                    ${item.quiz.options
                      .map((opt, idx) => {
                        let st =
                          "color:var(--muc);background:var(--the);border:2px solid var(--vien);";
                        if (chosenQuiz !== undefined) {
                          st =
                            idx === item.quiz.answerIdx
                              ? "color:var(--muc);background:var(--lam-nhat);border:2px solid var(--lam);font-weight:700;"
                              : idx === chosenQuiz
                                ? "color:var(--muc-phu);background:var(--do-nhat);border:2px solid var(--do-son);text-decoration:line-through;"
                                : "color:var(--muc-phu);background:var(--nen);border:2px solid var(--vien);";
                        }
                        return `<button type="button" data-quiz-choice="${idx}" class="w-full text-left py-2 px-3 rounded-[6px] text-xs cursor-pointer" style="${st}">${opt}</button>`;
                      })
                      .join("")}
                  </div>
                  ${chosenQuiz !== undefined ? `<p class="text-xs" style="color:var(--muc-phu);line-height:1.4;"><strong>${chosenQuiz === item.quiz.answerIdx ? "Chính xác:" : "Đáp án đúng:"}</strong> ${item.quiz.explain}</p>` : ""}
                </div>
              `
                  : ""
              }
            </section>
          `
              : ""
          }

          <!-- Cuisine Independent Dual Star Ratings -->
          ${
            groupType === "cuisine"
              ? `
            <section class="pt-3 space-y-2.5" style="border-top:2px solid var(--vien);">
              <div class="hue-kicker text-xs" style="color:var(--muc);">Chấm vị riêng 2 người</div>
              ${["p1", "p2"]
                .map((sl) => {
                  const info = pInfo(sl);
                  const val = e.ratings?.[sl] || 0;
                  return `
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold" style="color:${state.activePlayer === sl ? info.color : "var(--muc-phu)"};">${esc(info.name)}</span>
                    <div class="flex items-center gap-1 shrink-0">
                      ${[1, 2, 3, 4, 5]
                        .map(
                          (s) => `
                        <button type="button" ${state.online && sl!==state.activePlayer?"disabled":""} aria-label="${esc(info.name)} · ${s} sao" aria-pressed="${s === val}" data-rate-slot="${sl}" data-rate-star="${s}" class="w-7 h-7 rounded-[6px] text-xs font-bold cursor-pointer" style="${s <= val ? `background:${info.color};border:2px solid ${info.color};color:var(--the);` : "background:var(--the);border:2px solid var(--vien);color:var(--muc-phu);"}">★</button>
                      `,
                        )
                        .join("")}
                    </div>
                  </div>
                `;
                })
                .join("")}
            </section>
          `
              : ""
          }

          <!-- Step 04: Subtle Memory Photo Pin -->
          <section class="pt-3 space-y-1.5" style="border-top:2px solid var(--vien);">
            <div class="hue-kicker text-xs" style="color:var(--muc-phu);">Ảnh kỷ niệm</div>
            <button type="button" id="btnTogglePhoto" class="w-full px-3 py-2 rounded-[6px] flex items-center justify-between gap-2 text-xs cursor-pointer" style="border:2px solid var(--vien);background:var(--the);color:${e.hasPhoto ? "var(--lam)" : "var(--muc)"};">
              <span class="flex items-center gap-2 font-semibold">
                ${ICONS.camera}
                <span>${state.online ? "Xem và ghim ảnh" : "+ Ghim ảnh kỷ niệm"}</span>
              </span>
              <span class="text-xs font-bold" style="color:var(--lam);">${state.online ? "Mở" : "Chọn"}</span>
            </button>
          </section>

          ${
            nextInSite
              ? `
            <button type="button" id="btnNextStop" data-open-item="${nextInSite.id}" class="w-full py-2.5 rounded-[6px] text-xs font-bold cursor-pointer" style="border:2px solid var(--lam);color:var(--lam);background:var(--the);">
              Trạm tiếp theo · <span class="tabular-nums">${String(nextInSite.order).padStart(2, "0")}</span> ${nextInSite.title} →
            </button>
          `
              : ""
          }
        `;
  }
  function openDiploma(id) {
    const d = getDiplomas().find((x) => x.id === id);
    if (!d) return;
    const p1 = pInfo("p1");
    const p2 = pInfo("p2");
    return `
          <div class="hue-kicker text-xs" style="color:var(--lam);">${d.rank}</div>
          <h3 class="hue-serif text-xl font-semibold" style="color:var(--muc);">${d.title}</h3>
          <div class="h-[2px] w-16 mx-auto" style="background:var(--vien);"></div>
          <p class="text-xs" style="color:var(--muc-phu);line-height:1.4;">
            ${d.unlocked ? `Chuẩn ban cho <strong>${esc(p1.name)}</strong> &amp; <strong>${esc(p2.name)}</strong> — ${d.desc}` : `Điều kiện mở khóa: <strong>${d.req}</strong>.`}
          </p>
          <div class="flex justify-center pt-1">
            ${d.unlocked ? `<span class="seal-ink -rotate-6">${renderSealStamp("cert", "ĐẠT", "w-14 h-14")}</span>` : `<span class="hue-kicker text-xs" style="color:var(--muc-phu);">Chưa đạt ấn</span>`}
          </div>
          <button type="button" id="btnCloseDiploma" class="w-full py-2 rounded-[6px] text-xs font-bold cursor-pointer" style="border:2px solid var(--muc);color:var(--muc);background:var(--the);">
            Đóng sắc phong
          </button>
        `;
  }
  function navigation() {
    const navItems = [
      {
        id: "home",
        label: "Khám phá",
        icon: ICONS.compass,
        active: state.screen === "home" || state.screen === "board",
      },
      {
        id: "codex",
        label: "Sổ tay",
        icon: ICONS.book,
        active: state.screen === "codex",
      },
      {
        id: "seals",
        label: "Sắc phong",
        icon: ICONS.award,
        active: state.screen === "seals",
      },
      {
        id: "recap",
        label: "Hồi ký",
        icon: ICONS.spark,
        active: state.screen === "recap",
      },
    ];
    return navItems
      .map(
        (n) => `
            <button type="button" data-phone-nav="${n.id}" class="flex flex-col items-center justify-center gap-0.5 py-2.5 cursor-pointer" style="background:${n.active ? "var(--lam)" : "var(--the)"};color:${n.active ? "var(--the)" : "var(--muc-phu)"};font-weight:${n.active ? "700" : "500"};">
              ${n.icon}
              <span class="text-xs" style="line-height:1.4;">${n.label}</span>
            </button>
          `,
      )
      .join("");
  }
  const screens = {
    setup: renderOnboarding,
    home: renderHome,
    board: renderBoard,
    codex: renderCodex,
    seals: renderSeals,
    recap: renderRecap,
  };
  return {
    body: screens[state.screen](),
    nav: state.screen === "setup" ? "" : navigation(),
    sheet: state.openItemId ? renderSheetContent(state.openItemId) : "",
    diploma: state.openDiplomaId ? openDiploma(state.openDiplomaId) : "",
  };
}
