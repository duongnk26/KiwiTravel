import {stepNumber,walkingOrder} from "../../shared/routes";
// Original mobile templates from P0. Only trusted SVG and escaped user text enter markup.
import { routeMap } from "./routeMap";
import data from "../../data/hue-stations.json";
import previousQuestions from "../../data/hue-questions-v1.json";

function questionFor(item, entry) {
  const previous = item && previousQuestions[item.id];
  if (!previous || !entry || entry.questionVersion === 2 ||
      Object.values(entry.playerStatus).every(status => status === "pending")) return item;
  return { ...item, ...previous };
}
import { portraits as CHARACTERS } from "./portraits";
import {
  buildBingoLines,
  computeBingo,
  getNextStation,
  locked as isTileBothFailed,
  other as otherSlot,
} from "../../shared/game";
const {
  historicalSites,
  extraCategories: EXTRA_CATEGORIES,
  cuisineFilters: CUISINE_FILTERS,
} = data;
// Keep marker indices, grid positions and line calculations in walking order.
const HISTORICAL_SITES = historicalSites.map((site) => ({
  ...site, items: walkingOrder(site),
}));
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
    const txt = sealDisplayText(rawName, "01");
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
  const txt = sealDisplayText(rawName, "02");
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
export const HOME_HERO_SVG = `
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
  function rescueLabel(slot) {
    return slot === state.activePlayer ? "Đến lượt bạn cứu ô" : "Chờ " + esc(pInfo(slot).name);
  }

  function pInfo(slot) {
    const p = state.players[slot];
    const ch = getChar(p.charId);
    return {
      slot,
      name: p.name.trim() || (slot === "p1" ? "Người 1" : "Người 2"),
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

  function archPriority(it) {
    const e = state.entries[it.id];
    if (isTileOneFailed(e)) return 0;
    if (!isTileResolved(e)) return 1;
    if (isTileComplete(e)) return 2;
    return 3;
  }

  function sortArchItems(items) {
    return items
      .map((it, idx) => ({ it, idx, p: archPriority(it) }))
      .sort((a, b) => a.p - b.p || a.idx - b.idx)
      .map((x) => x.it);
  }

  function getArchItemsForSite(siteId) {
    return sortArchItems(
      EXTRA_CATEGORIES.architecture.items.filter((it) =>
        (it.relatedSpots || []).some((s) => s.siteId === siteId),
      ),
    );
  }

  function getArchItemsForStation(stationId) {
    return sortArchItems(
      EXTRA_CATEGORIES.architecture.items.filter((it) =>
        (it.relatedSpots || []).some((s) =>
          (s.stationIds || []).includes(stationId),
        ),
      ),
    );
  }

  function archItemMeta(it) {
    const e = state.entries[it.id];
    if (isTileComplete(e)) {
      const inf = pInfo(e.stampedBy);
      return {
        style: `background:${inf.soft};border:2px solid ${inf.border};color:${inf.color};`,
        badgeStyle: `color:${inf.color};`,
        badgeText: `Đã đóng ấn · ${esc(inf.name)}`,
      };
    }
    if (isTileBothFailed(e)) {
      return {
        style:
          "background:var(--khoa);border:2px solid var(--vien);color:var(--khoa-chu);",
        badgeStyle: "color:var(--khoa-chu);",
        badgeText: "Đã khóa",
      };
    }
    if (isTileOneFailed(e)) {
      const waiting = e.playerStatus.p1 === "failed" ? "p2" : "p1";
      const label =
        waiting === state.activePlayer
          ? "Cứu ô →"
          : `Chờ ${esc(pInfo(waiting).name)}`;
      return {
        style:
          "background:var(--lam-nhat);border:2px dashed var(--lam);color:var(--muc);",
        badgeStyle: "color:var(--lam);",
        badgeText: label,
      };
    }
    return {
      style:
        "background:var(--the);border:2px solid var(--lam);color:var(--muc);",
      badgeStyle: "color:var(--lam);",
      badgeText: "Săn ngay →",
    };
  }

  function renderFailedStampSvg(sizeClass = "w-9 h-9") {
    return `<svg viewBox="0 0 40 40" class="${sizeClass} block" aria-hidden="true">
          <rect x="4" y="4" width="32" height="32" rx="4" fill="none" stroke="var(--muc-phu)" stroke-width="2" stroke-dasharray="3 2"/>
          <path d="M12 12 L28 28 M28 12 L12 28" stroke="var(--muc-phu)" stroke-width="3" stroke-linecap="square"/>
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
                  <div class="hue-serif text-base font-semibold break-words" style="color:var(--muc);"><span class="tabular-nums">${String(stepNumber(activeSite,nextStop.id)).padStart(2, "0")}</span> · ${nextStop.title}</div>
                  <div class="text-xs break-words" style="color:var(--muc-phu);">${oneFail ? `${esc(failedInf.name)} chưa đạt · ${rescueLabel(rescueInf.slot)}` : "Mở thử thách quan sát"}</div>
                </div>
                <span class="text-xs font-bold shrink-0 px-2.5 py-1.5 rounded-[6px]" style="background:var(--lam);color:var(--the);">Mở →</span>
              </button>
              `;
                  })()
                : ""
            }

            <nav aria-label="Mục lục" class="grid grid-cols-2 gap-2">
              ${["history", "architecture", "cuisine", "lifestyle"].map(id => {
                const cat = EXTRA_CATEGORIES[id];
                const done = cat ? cat.items.filter(i => state.entries[i.id].stampedBy).length : histDone;
                const total = cat ? cat.items.length : histTotal;
                const wins = cat ? totals.bingoMap[`cat:${id}`] : HISTORICAL_SITES.reduce((sum, site) => sum + (totals.bingoMap[`site:${site.id}`] || 0), 0);
                return `
                  <button type="button" data-open-section="${id}" class="text-left p-2 rounded-[6px] text-xs font-bold" style="background:var(--lam-nhat);border:2px solid var(--lam);color:var(--muc);">
                    ${cat ? cat.name : "Di tích &amp; Lịch sử"}
                    <span class="block tabular-nums font-medium" style="color:var(--lam)">${done}/${total} ấn${wins ? ` · ${wins} Bingo` : ""}</span>
                  </button>`;
              }).join("")}
            </nav>

            <!-- Di tích & Lịch sử — Clean 2-Column Compact Monument Cards -->
            <section class="space-y-2 pt-1">
              <div class="flex items-baseline justify-between gap-2 pb-1" style="border-bottom:2px solid var(--vien);">
                <h3 class="hue-kicker text-xs">Chọn di tích</h3>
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
            ${cfg.isHistory ? '<div data-board-header class="sticky top-0 z-40 bg-(--nen) space-y-1 pb-1">' : ""}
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

            <div class="flex items-center gap-4 whitespace-nowrap" style="border-bottom:2px solid var(--vien);">
              <button type="button" data-history-mode="route" aria-pressed="${state.historyViewMode === "route"}" class="text-xs font-bold min-h-[44px] cursor-pointer" style="color:${state.historyViewMode === "route" ? "var(--lam)" : "var(--muc-phu)"};border-bottom:${state.historyViewMode === "route" ? "3px solid var(--lam)" : "3px solid transparent"};">
                Lộ trình
              </button>
              <button type="button" data-history-mode="bingo" aria-pressed="${state.historyViewMode === "bingo"}" class="text-xs font-bold min-h-[44px] cursor-pointer" style="color:${state.historyViewMode === "bingo" ? "var(--lam)" : "var(--muc-phu)"};border-bottom:${state.historyViewMode === "bingo" ? "3px solid var(--lam)" : "3px solid transparent"};">
                Bảng Bingo
              </button>
              ${state.historyViewMode === "route" ? '<span class="ml-auto text-xs whitespace-normal text-right text-(--muc-phu)">Xem luật ở Bảng Bingo</span>' : ""}
            </div>
            </div>
          `;
    } else if (state.activeSection === "cuisine") {
      html += `
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1" style="border-bottom:2px solid var(--vien);">
              ${CUISINE_FILTERS.map((f) => {
                const act = state.cuisineFilter === f.id;
                return `
                  <button type="button" data-cuisine-filter="${f.id}" class="text-xs font-bold min-h-[44px] cursor-pointer shrink-0" style="color:${act ? "var(--lam)" : "var(--muc-phu)"};border-bottom:${act ? "3px solid var(--lam)" : "3px solid transparent"};">
                    ${f.label}
                  </button>
                `;
              }).join("")}
            </div>
          `;
    }

    if (!cfg.isHistory || state.historyViewMode === "bingo") {
      html += `<p class="text-xs text-pretty" style="color:var(--muc-phu)">Đóng đủ ấn trên một hàng${cfg.rows === cfg.cols ? ", cột hoặc đường chéo" : " hoặc cột"} để đạt Bingo. Nếu cả hai cùng sai một ô, mọi đường qua ô đó đều bị khóa.</p>`;
    }

    if (cfg.isHistory) {
      const siteArchItems = getArchItemsForSite(cfg.site.id);
      if (siteArchItems.length > 0) {
        const remaining = siteArchItems.filter(
          (it) => !isTileResolved(state.entries[it.id]),
        ).length;
        const doneArch = siteArchItems.filter((it) =>
          isTileComplete(state.entries[it.id]),
        ).length;
        const panelOpen = Boolean(state.archPanelOpen);
        const countText =
          remaining > 0
            ? `còn <span class="tabular-nums">${remaining}/${siteArchItems.length}</span> ô`
            : `Đã xong <span class="tabular-nums">${doneArch}/${siteArchItems.length}</span>`;
        html += `
          <div data-site-arch-panel class="space-y-1.5">
            <button type="button" data-toggle-arch-panel aria-expanded="${panelOpen}" class="w-full min-h-[44px] px-3 py-2 rounded-[6px] flex items-center justify-between gap-2 text-left text-xs cursor-pointer" style="background:var(--the);border:2px solid var(--vien);color:var(--muc);">
              <span class="font-bold">Kiến trúc tại đây · <span class="font-semibold" style="color:${remaining > 0 ? "var(--lam)" : "var(--muc-phu)"};">${countText}</span></span>
              <span class="font-bold shrink-0" style="color:var(--lam);">${panelOpen ? "Thu gọn" : "Xem"}</span>
            </button>
            ${
              panelOpen
                ? `<div class="grid grid-cols-1 gap-1.5">
                  ${siteArchItems
                    .map((it) => {
                      const meta = archItemMeta(it);
                      return `
                        <button type="button" data-open-item="${it.id}" class="w-full min-h-[44px] px-3 py-2 rounded-[6px] flex items-center justify-between gap-2 text-left text-xs cursor-pointer" style="${meta.style}line-height:1.4;">
                          <span class="font-semibold">${esc(it.title)}</span>
                          <span class="font-bold shrink-0" style="${meta.badgeStyle}">${meta.badgeText}</span>
                        </button>`;
                    })
                    .join("")}
                </div>`
                : ""
            }
          </div>
        `;
      }
    }

    // Winning Bingo Banner for non-row wins (columns / diagonals)
    const nonRowLines = lines.filter((l) => l.type !== "row");
    if (
      nonRowLines.length > 0 &&
      (!cfg.isHistory || state.historyViewMode === "bingo")
    ) {
      html += `
            <div class="flex items-center justify-between gap-2 px-3 py-1.5 rounded-[6px] text-xs font-bold" style="background:var(--muc);color:var(--the);">
              <span data-bingo-banner>BINGO · ${nonRowLines.map((l) => l.label).join(" · ")}</span>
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

    const onRoute = cfg.isHistory && state.historyViewMode === "route";
    if (onRoute) {
      const markers = cfg.items.map(({ id }) => {
        const entry = state.entries[id];
        const next = nextStop?.id === id;
        if (isTileComplete(entry))
          return {
            kind: entry.stampedBy,
            status: "Đã đóng ấn · " + esc(pInfo(entry.stampedBy).name),
          };
        if (isTileBothFailed(entry))
          return { kind: "locked", status: "Không đạt" };
        if (isTileOneFailed(entry)) {
          const waiting = entry.playerStatus.p1 === "failed" ? "p2" : "p1";
          return {
            kind: "rescue",
            next,
            status: rescueLabel(waiting),
          };
        }
        return { kind: "", next, status: next ? "Kế tiếp" : "Chưa đối chiếu" };
      });
      const pending = markers.find((m) => m.next);
      html += `<div data-route-next class="text-xs">
        <button type="button" class="font-bold w-full min-h-[44px] rounded-[6px] px-2 py-2 enabled:bg-[var(--lam)] enabled:text-white" ${nextStop ? `data-open-item="${nextStop.id}"` : "disabled"}>${nextStop ? `${pending.status} · ${stepNumber(cfg.site,nextStop.id)}. ${nextStop.title}` : "Đã đi hết các trạm"}</button>
      </div>${routeMap(cfg.site, markers)}`;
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
        const seqNum = String(cfg.isHistory ? stepNumber(cfg.site,item.id) : item.order || idx + 1).padStart(2, "0");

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
            ? "var(--muc-phu)"
            : isNext || oneFailed
              ? "var(--lam)"
              : "var(--muc-phu)";
        const titleColor = "var(--muc)";
        const numColor = bothFailed
          ? "var(--muc-phu)"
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
                  <span class="seal-ink absolute top-1 right-1 z-20" style="--seal-rot:${rot};transform:rotate(${rot});">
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
                            ? rescueLabel(rescueInf.slot)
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

    if (onRoute) return html + "</div>";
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

  function renderSheetContent(itemId) {
    const meta = findMeta(itemId);
    const e = state.entries[itemId];
    if (!meta || !e) return;
    const { groupType, groupId, groupName } = meta;
    const item = questionFor(meta.item, e);
    const isSite = groupType === "history";
    const site = isSite ? HISTORICAL_SITES.find((s) => s.id === groupId) : null;
    const nextInSite = site
      ? walkingOrder(site).find(
          (x,i) => i >= stepNumber(site,item.id) && !isTileResolved(state.entries[x.id]),
        )
      : null;

    const cur = state.activePlayer;
    const other = otherSlot(cur);
    const curInf = pInfo(cur);
    const otherInf = pInfo(other);
    const stamped = isTileComplete(e);
    const bothFailed = isTileBothFailed(e);
    const isResolved = stamped || bothFailed;
    const inf = stamped ? pInfo(e.stampedBy) : null;
    const curStatus = e.playerStatus[cur];
    const otherStatus = e.playerStatus[other];
    const isCurFailed = !isResolved && curStatus === "failed";
    const isRescueTurn =
      !isResolved && curStatus === "pending" && otherStatus === "failed";
    const selectedOption =
      state.selectedOption !== null && state.selectedOption !== undefined
        ? state.selectedOption
        : null;
    const letters = ["A", "B", "C", "D"];
    const challenge = item.challenge;
    const choices = e.choices || {};

    const noteSlot = cur;
    const draftKey = `${itemId}:${noteSlot}`;
    const savedNote = e.notes[noteSlot] || "";
    const draftVal =
      state.draftObs[draftKey] !== undefined
        ? state.draftObs[draftKey]
        : savedNote;

    const microHeader = isSite
      ? `${groupName} · Trạm ${String(stepNumber(site,item.id)).padStart(2, "0")}`
      : groupName;

    const rot = inf && inf.slot === "p1" ? "-9deg" : "7deg";

    let badgeText = "Chưa trả lời";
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
      badgeText = `${esc(curInf.name)} chọn chưa đúng · Chờ ${esc(otherInf.name)}`;
      badgeStyle =
        "color:var(--lam);border:2px dashed var(--lam);background:var(--lam-nhat);";
    } else if (isRescueTurn) {
      badgeText = rescueLabel(cur);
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

    const noteField = `
      <label for="sheetObsInput" class="block text-xs font-semibold">Ghi chú riêng (tùy chọn)</label>
      <textarea id="sheetObsInput" maxlength="1000" rows="2" class="journal-input w-full py-1.5 text-xs min-h-[44px] max-h-40 resize-y [field-sizing:content]">${esc(draftVal)}</textarea>`;
    const renderNoteRow = (allowEdit) => {
      if (allowEdit && state.editingNoteId === itemId) {
        return `
              <div class="space-y-1.5">
                ${noteField}
                <div class="flex justify-end gap-2">
                  <button type="button" id="btnCancelEditNote" class="min-h-[44px] min-w-[44px] text-xs px-2 py-1 cursor-pointer" style="color:var(--muc-phu);">Hủy</button>
                  <button type="button" id="btnSaveEditedNote" class="min-h-[44px] min-w-[44px] text-xs font-bold px-2.5 py-1 rounded-[6px] cursor-pointer" style="border:2px solid var(--lam);color:var(--lam);background:var(--the);">Lưu ghi chú</button>
                </div>
              </div>
            `;
      }
      const ownerLabel = esc(curInf.name);
      return `
            <div class="flex items-start justify-between gap-2 text-xs" style="line-height:1.4;">
              <span class="min-w-0 wrap-anywhere" style="color:var(--muc);">
                ${
                  savedNote
                    ? `<span class="font-bold" style="color:var(--muc-phu);">Ghi chú của ${ownerLabel}:</span> <span class="whitespace-pre-wrap">“${esc(savedNote)}”</span>`
                    : `<span style="color:var(--muc-phu);">Chưa có ghi chú riêng của ${ownerLabel}.</span>`
                }
              </span>
              ${allowEdit ? `<button type="button" id="btnEditNote" class="min-h-[44px] min-w-[44px] text-xs font-bold underline shrink-0 cursor-pointer" style="color:var(--lam);">${savedNote ? "Sửa" : "Thêm ghi chú"}</button>` : ""}
            </div>
          `;
    };

    const renderOptions = () => {
      if (!isResolved && curStatus === "pending") {
        return `
              <div class="space-y-2">
                ${challenge.options
                  .map((opt, idx) => {
                    const active = selectedOption === idx;
                    const boxStyle = active
                      ? "background:var(--lam-nhat);border:2px solid var(--lam);color:var(--muc);font-weight:700;"
                      : "background:var(--the);border:2px solid var(--vien);color:var(--muc);font-weight:500;";
                    const tagStyle = active
                      ? "background:var(--lam);color:var(--the);border:2px solid var(--lam);"
                      : "background:var(--nen);color:var(--muc-phu);border:2px solid var(--vien);";
                    return `
                  <button type="button" data-pick-option="${idx}" aria-pressed="${active}" class="w-full text-left px-3 py-2.5 rounded-[6px] flex items-center gap-2.5 text-xs cursor-pointer" style="${boxStyle}line-height:1.4;">
                    <span class="w-6 h-6 shrink-0 rounded-[4px] flex items-center justify-center text-xs font-bold tabular-nums" style="${tagStyle}">${letters[idx]}</span>
                    <span class="flex-1">${esc(opt)}</span>
                  </button>`;
                  })
                  .join("")}
              </div>
              <div class="sticky bottom-0 z-10 bg-(--the) pt-1" style="padding-bottom:max(4px,env(safe-area-inset-bottom));">
              <button type="button" data-action="submit-answer" ${selectedOption === null ? "disabled" : ""} class="${selectedOption === null ? "w-full py-3 px-4 rounded-[6px] flex items-center justify-center gap-2" : "stamp-cta w-full py-3 px-4 flex items-center justify-center gap-2 cursor-pointer"}" style="${selectedOption === null ? "background:var(--nen);border:2px solid var(--vien);color:var(--muc-phu);" : `background:${curInf.color};border-color:${curInf.color};`}">
                ${selectedOption === null ? "" : renderButtonSealIcon(curInf.slot, "var(--the)")}
                <span class="text-xs font-bold">${
                  selectedOption === null
                    ? "Chọn 1 đáp án A, B, C hoặc D"
                    : isRescueTurn
                      ? `Chốt đáp án ${letters[selectedOption]} · Cứu ô (${esc(curInf.name)})`
                      : `Chốt đáp án ${letters[selectedOption]} · Đóng ấn (${esc(curInf.name)})`
                }</span>
              </button>
              </div>
            `;
      }
      if (!isResolved && isCurFailed) {
        const myChoice = choices[cur];
        return `
              <div class="space-y-2">
                ${challenge.options
                  .map((opt, idx) => {
                    const isMine = myChoice === idx;
                    const boxStyle = isMine
                      ? "background:var(--do-nhat);border:2px solid var(--do-son);color:var(--muc);font-weight:700;"
                      : "background:var(--nen);border:2px solid var(--vien);color:var(--muc-phu);font-weight:400;";
                    const tagStyle = isMine
                      ? "background:var(--do-son);color:var(--the);border:2px solid var(--do-son);"
                      : "background:var(--the);color:var(--muc-phu);border:2px solid var(--vien);";
                    return `
                  <button type="button" disabled class="w-full text-left px-3 py-2.5 rounded-[6px] flex items-center gap-2.5 text-xs" style="${boxStyle}line-height:1.4;">
                    <span class="w-6 h-6 shrink-0 rounded-[4px] flex items-center justify-center text-xs font-bold tabular-nums" style="${tagStyle}">${letters[idx]}</span>
                    <span class="flex-1 min-w-0">
                      <span class="block">${esc(opt)}</span>
                      ${isMine ? `<span class="block mt-0.5 text-xs font-bold" style="color:var(--do-son);">Bạn chọn · Sai</span>` : ""}
                    </span>
                  </button>`;
                  })
                  .join("")}
              </div>
            `;
      }
      if (!isResolved) {
        return `
              <div class="space-y-2">
                ${challenge.options
                  .map(
                    (opt, idx) => `
                  <button type="button" disabled class="w-full text-left px-3 py-2.5 rounded-[6px] flex items-center gap-2.5 text-xs" style="background:var(--nen);border:2px solid var(--vien);color:var(--muc-phu);font-weight:400;line-height:1.4;">
                    <span class="w-6 h-6 shrink-0 rounded-[4px] flex items-center justify-center text-xs font-bold tabular-nums" style="background:var(--the);color:var(--muc-phu);border:2px solid var(--vien);">${letters[idx]}</span>
                    <span class="flex-1 min-w-0">${esc(opt)}</span>
                  </button>`,
                  )
                  .join("")}
              </div>
            `;
      }
      return `
            <div class="space-y-2">
              ${challenge.options
                .map((opt, idx) => {
                  const isRight = idx === challenge.answerIndex;
                  const pickedBy = ["p1", "p2"].filter(
                    (sl) => choices[sl] === idx,
                  );
                  const wrongPicked = !isRight && pickedBy.length > 0;
                  const boxStyle = isRight
                    ? "background:var(--lam-nhat);border:2px solid var(--lam);color:var(--muc);font-weight:700;"
                    : wrongPicked
                      ? "background:var(--do-nhat);border:2px solid var(--do-son);color:var(--muc);font-weight:600;"
                      : "background:var(--nen);border:2px solid var(--vien);color:var(--muc-phu);font-weight:400;";
                  const tagStyle = isRight
                    ? "background:var(--lam);color:var(--the);border:2px solid var(--lam);"
                    : wrongPicked
                      ? "background:var(--do-son);color:var(--the);border:2px solid var(--do-son);"
                      : "background:var(--the);color:var(--muc-phu);border:2px solid var(--vien);";
                  const noteLabel = isRight
                    ? `<span class="block mt-0.5 text-xs font-bold" style="color:var(--lam);">Đáp án đúng</span>`
                    : wrongPicked
                      ? `<span class="block mt-0.5 text-xs font-bold" style="color:var(--do-son);">${pickedBy.map((sl) => esc(pInfo(sl).name)).join(", ")} chọn</span>`
                      : "";
                  return `
                <button type="button" disabled class="w-full text-left px-3 py-2.5 rounded-[6px] flex items-center gap-2.5 text-xs" style="${boxStyle}line-height:1.4;">
                  <span class="w-6 h-6 shrink-0 rounded-[4px] flex items-center justify-center text-xs font-bold tabular-nums" style="${tagStyle}">${letters[idx]}</span>
                  <span class="flex-1 min-w-0">
                    <span class="block">${esc(opt)}</span>
                    ${noteLabel}
                  </span>
                </button>`;
                })
                .join("")}
            </div>
          `;
    };

    const returnMeta =
      groupType === "architecture" && state.returnToItemId
        ? findMeta(state.returnToItemId)
        : null;
    const stationArchItems = isSite ? getArchItemsForStation(itemId) : [];
    const advance = returnMeta
      ? `<button type="button" data-open-item="${returnMeta.item.id}" class="w-full min-h-[44px] py-2.5 rounded-[6px] text-xs font-bold cursor-pointer" style="border:2px solid var(--lam);color:var(--the);background:var(--lam);">← Quay lại ${esc(returnMeta.item.title)}</button>`
      : `${
            nextInSite
              ? `
            <button type="button" id="btnNextStop" data-open-item="${nextInSite.id}" class="w-full min-h-[44px] py-2.5 rounded-[6px] text-xs font-bold cursor-pointer" style="border:2px solid var(--lam);color:var(--the);background:var(--lam);">
              Trạm tiếp theo · <span class="tabular-nums">${String(stepNumber(site,nextInSite.id)).padStart(2, "0")}</span> ${nextInSite.title} →
            </button>
          `
              : ""
          }` || (isResolved ? `<button type="button" data-close-station class="w-full min-h-[44px] rounded-[6px] text-xs font-bold" style="background:var(--lam);color:var(--the)">Quay lại</button>` : "");
    const resultDetails = () => `
            ${advance}
            <div class="px-3 py-2.5 space-y-2 rounded-[6px]" style="background:var(--nen);border:2px solid var(--vien);border-left:4px solid var(--lam);">
              <div class="hue-kicker text-xs" style="color:var(--lam);">Đáp án chuẩn tại hiện trường</div>
              ${renderAnswerKeyList()}
            </div>
            <aside aria-label="Ghi chú riêng" class="pt-2">${renderNoteRow(true)}</aside>
          `;
    let statusPanelHtml = "";
    if (stamped) {
      statusPanelHtml = `
            <div class="flex items-center gap-3 text-sm font-bold" style="color:${inf.color}">
              <span class="seal-ink shrink-0" style="transform:rotate(${rot})">${renderSealStamp(inf.slot, inf.name, "w-12 h-12")}</span>
              ${esc(inf.name)} đã ${Object.values(e.playerStatus).includes("failed") ? "cứu ô và " : ""}đóng ấn
            </div>
          `;
    } else if (bothFailed) {
      const board = site ?? Object.values(EXTRA_CATEGORIES).find((b) => b.id === groupId);
      const blocked = buildBingoLines(board).filter((line) => line.ids.includes(itemId));
      statusPanelHtml = `
            <div class="px-3 py-2.5 space-y-1 rounded-[6px]" style="background:var(--khoa);border:2px solid var(--vien);">
              <div class="hue-serif text-sm font-semibold" style="color:var(--muc);">Ô này đã khóa (Cả hai chọn chưa đúng)</div>
              <p class="text-xs" style="color:var(--muc-phu);line-height:1.4;">
                Cả ${esc(pInfo("p1").name)} và ${esc(pInfo("p2").name)} đều chọn chưa đúng. Đường Bingo bị khóa: ${blocked.map((line) => line.label).join(", ")}.
              </p>
            </div>
          `;
    } else if (isCurFailed) {
      statusPanelHtml = `
            <div class="px-3 py-2.5 space-y-2 rounded-[6px]" style="background:var(--lam-nhat);border:2px dashed var(--lam);">
              <div class="hue-serif text-sm font-semibold" style="color:var(--muc);">${esc(curInf.name)} đã chọn chưa đúng</div>
              <p class="text-xs" style="color:var(--muc-phu);line-height:1.4;">
                Còn một lượt cho ${esc(otherInf.name)} cứu ô. Hãy cùng quan sát và bàn bạc trước khi chốt.
              </p>
              ${
                state.canSwitch
                  ? `<button type="button" data-action="switch-to-other" class="min-h-[44px] w-full py-2 px-3 rounded-[6px] text-xs font-bold cursor-pointer" style="border:2px solid var(--lam);color:var(--lam);background:var(--the);">
                Đổi sang ${esc(otherInf.name)} để cứu ô này →
              </button>`
                  : ""
              }
            </div>
            ${renderNoteRow(true)}
            <div class="pl-3 py-1 flex items-start gap-2 text-xs" style="border-left:3px solid var(--vien);color:var(--muc-phu);line-height:1.4;">
              ${ICONS.lock}
              <span>Đáp án chuẩn và giải mã sẽ mở sau khi ô được đóng ấn hoặc cả hai cùng chọn sai.</span>
            </div>
          `;
    } else {
      statusPanelHtml = `
            <div class="pl-3 py-1 flex items-start gap-2 text-xs" style="border-left:3px solid var(--vien);color:var(--muc-phu);line-height:1.4;">
              ${ICONS.lock}
              <span>Chọn 1 đáp án A, B, C hoặc D rồi bấm Chốt đáp án để app tự chấm và đóng ấn.</span>
            </div>
          `;
    }

    const showDecode = isResolved;
    const sheetHeader = `
          <!-- Clean Editorial Header -->
          <div class="relative pb-3 ${isResolved ? "pr-16" : ""} space-y-1.5" style="border-bottom:2px solid var(--vien);">
            ${
              returnMeta
                ? `<button type="button" data-open-item="${returnMeta.item.id}" class="text-xs font-bold cursor-pointer hover:underline" style="color:var(--lam);">← Quay lại ${esc(returnMeta.item.title)}</button>`
                : ""
            }
            <div class="flex flex-wrap items-center gap-2 pt-0.5">
              <span class="hue-kicker text-xs" style="color:var(--muc-phu);">${microHeader}</span>
              <span class="hue-kicker text-xs px-2 py-0.5 rounded-[4px]" style="${badgeStyle}">
                ${badgeText}
              </span>
            </div>
            ${isResolved ? `<p class="text-xs" style="color:var(--muc-phu);">${item.subtitle}</p>` : ""}
            ${
              stamped
                ? `
              <span class="seal-ink absolute bottom-1.5 right-1 z-20" style="--seal-rot:${rot};transform:rotate(${rot});">
                ${renderSealStamp(inf.slot, inf.name, "w-12 h-12")}
              </span>
            `
                : bothFailed
                  ? `
              <span class="absolute bottom-1.5 right-1 z-20 pointer-events-none" style="transform:rotate(-8deg);">
                ${renderFailedStampSvg("w-11 h-11")}
              </span>
            `
                  : ""
            }
          </div>
    `;
    const sheet = `
          <!-- Step 01: Observation & A/B/C/D Challenge -->
          <section class="space-y-2.5">
            ${
              isRescueTurn
                ? `
              <div class="px-3 py-2 text-xs rounded-[6px]" style="background:var(--lam-nhat);border:2px dashed var(--lam);color:var(--muc);line-height:1.4;">
                <strong>${esc(otherInf.name)}</strong> đã chọn chưa đúng. Nếu bạn chọn sai, ô này và các đường Bingo đi qua ô sẽ bị khóa.
              </div>
            `
                : ""
            }
            <p class="text-sm font-bold pt-1" style="color:var(--muc);line-height:1.45;">${esc(challenge.question)}</p>
            ${renderOptions()}
            ${
              !isResolved && curStatus === "pending"
                ? `
              ${noteField}
            `
                : ""
            }
          </section>

          <!-- Step 02: Verdict & Answer Key (STRICTLY LOCKED until resolved) -->
          <section id="stationVerdict" tabindex="-1" aria-label="Kết quả lần chốt" class="pt-3 space-y-2.5" style="border-top:2px solid var(--vien);">
            <div class="hue-kicker text-xs" style="color:${isResolved ? "var(--lam)" : "var(--muc-phu)"};">Kết quả &amp; Đáp án</div>
            ${statusPanelHtml}
            ${isResolved ? resultDetails() : ""}
          </section>

          <!-- Step 03: Historical Decode (ONLY after stamped or both-failed) -->
          ${
            showDecode
              ? `
            <section class="pt-3 space-y-2" style="border-top:2px solid var(--vien);">
              <div class="hue-kicker text-xs" style="color:var(--muc);">Giải mã câu chuyện</div>
              <div class="space-y-1">
                <div class="text-xs font-bold" style="color:var(--lam);">Vì sao lại như vậy?</div>
                <p class="text-sm pl-3" style="color:var(--muc);border-left:3px solid var(--lam);line-height:1.45;">${esc(item.decode)}</p>
              </div>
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

          ${
            stationArchItems.length > 0
              ? `
            <section data-station-arch-links class="pt-3 space-y-2" style="border-top:2px solid var(--vien);">
              <div class="hue-kicker text-xs" style="color:var(--lam);">Tiện mắt săn luôn · Kiến trúc tại trạm này</div>
              <div class="space-y-1.5">
                ${stationArchItems
                  .map((ar) => {
                    const meta = archItemMeta(ar);
                    return `
                      <button type="button" data-open-item="${ar.id}" data-open-arch-from="${itemId}" class="w-full min-h-[44px] px-3 py-2 rounded-[6px] flex items-center justify-between gap-2 text-left text-xs cursor-pointer" style="${meta.style}line-height:1.4;">
                        <span class="font-semibold">${esc(ar.title)}</span>
                        <span class="font-bold shrink-0" style="${meta.badgeStyle}">${meta.badgeText}</span>
                      </button>`;
                  })
                  .join("")}
              </div>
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

          ${!isResolved && (curStatus === "failed" || isRescueTurn)
            ? '<button type="button" data-close-station class="min-h-[44px] w-full text-xs font-semibold underline">Để sau · Giữ lượt cứu ô</button>'
            : !isResolved ? advance : ""}
          ${!state.online && (bothFailed || e.stampedBy === cur) ? `
            <button type="button" data-action="reset-tile" class="w-full min-h-[44px] text-xs font-medium underline" style="color:var(--muc-phu)">
              ${bothFailed ? "Đặt lại ô này" : "Gỡ ấn &amp; đặt lại ô"}
            </button>` : ""}
        `;
    return { sheetHeader, sheet };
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
    codex: () => "",
    seals: () => "",
    recap: () => "",
  };
  const { sheetHeader = "", sheet = "" } =
    (state.openItemId && renderSheetContent(state.openItemId)) || {};
  return {
    stationTitle: state.openItemId ? questionFor(findMeta(state.openItemId)?.item, state.entries[state.openItemId])?.title : "",
    body: screens[state.screen](),
    nav: state.screen === "setup" ? "" : navigation(),
    sheetHeader,
    sheet,
  };
}
