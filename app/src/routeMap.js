import { planFor } from "../../shared/routes";
const plans = {
  "dai-noi": {
    ground: `
      <path class="water" d="M0 521H360V572H0Z M118 456H242V509H118Z"/>
      <path class="court" d="M155 602V392H205V602Z M119 372H241V450H119Z"/>
      <path d="M12 14H348V325M348 354V520H12V14 M18 20H342V325M342 354V514H18V20 M123 24H238V223H123Z M25 25H103V107H25Z M25 116H103V220H25Z M25 250H103V480H25Z M129 249H231V368H129Z M259 151H330V234H259Z M20 595H340 M125 644H235L220 616H140Z"/>
      ${hall(180, 38, 1.3)}${hall(180, 300, 1.45)}${hall(180, 543, 1.85)}
      ${hall(62, 435)}${hall(62, 272)}${hall(62, 149)}${hall(62, 47)}${hall(292, 184)}${hall(328, 339, 0.7)}
      ${grove(292, 84)}${grove(288, 448)}${grove(67, 613)}`,
  },
  "minh-mang": {
    axial: true,
    ground: `
      <path class="water" d="M10 38Q88 10 123 58Q180 128 237 58Q272 10 350 38V158Q301 124 247 172Q180 232 113 172Q59 124 10 158Z"/>
      <circle class="court" cx="180" cy="35" r="32"/><circle cx="180" cy="35" r="27"/>
      <path class="court" d="M170 67H190V449H170Z M134 122H226V177H134Z M63 234H297V323H63Z M83 351H277V472H83Z"/>
      <path d="M90 241H270V315H90Z M105 170V223M116 177V223M244 177V223M255 170V223 M23 499H95M119 499H155M205 499H241M267 499H337"/>
      ${hall(180, 146, 1.25)}${hall(180, 259, 1.7)}${hall(180, 377)}${hall(180, 493, 1.2)}
      ${hall(106, 496, 0.42)}${hall(254, 496, 0.42)}${grove(48, 195)}${grove(312, 310)}${grove(48, 422)}`,
  },
  "tu-duc": {
    ground: `
      <path class="water" d="M404 40 Q442 56 440 146 L468 156 Q550 132 544 282 Q534 408 424 398 L424 286 L416 208 L412 148 Z"/>
      <path class="court" d="M448 356 Q462 274 520 258 Q518 352 448 356 Z"/>
      <path d="M414 193 L458 188 M414 201 L458 196"/>
      <path class="court" d="M458 172 H502 V206 H458 Z"/>
      ${hall(480, 187, 0.72)}
      <path class="court" d="M424 274 H448 V298 H424 Z"/>
      ${hall(436, 285, 0.44)}
      <path class="court" d="M104 232 H346 V406 H104 Z"/>
      <path d="M112 240 H338 V398 H112 Z M328 268 H346 V304 H328 Z"/>
      ${hall(337, 285, 0.58)}
      <path d="M262 246 H308 V258 H262 Z M262 322 H308 V334 H262 Z"/>
      <path d="M206 264 H254 V310 H206 Z"/>
      ${hall(230, 286, 0.76)}
      <path d="M120 264 H168 V310 H120 Z"/>
      ${hall(144, 286, 0.72)}
      <path d="M172 346 H226 V388 H172 Z"/>
      ${hall(199, 366, 0.54)}
      <path class="court" d="M266 78 H366 V138 H266 Z"/>
      <path d="M282 90 H350 M282 126 H350"/>
      <path class="court" d="M190 84 H234 V132 H190 Z"/>
      ${hall(212, 106, 0.7)}
      <path stroke-dasharray="3 2" d="M238 94 V122"/>
      <path class="water" d="M150 68 Q174 108 150 148 Q126 108 150 68 Z"/>
      <path class="court" d="M16 76 H76 V140 H16 Z"/>
      <path d="M24 84 H68 V132 H24 Z M210 498 H454 L510 458"/>
      ${hall(402, 472, 0.65)}
      ${grove(62, 232)}${grove(62, 386)}${grove(498, 76)}`,
  },
  "khai-dinh": {
    ground: `
      <path d="M12 656H348"/>
      ${Array.from({ length: 6 }, (_, i) => `<path d="M136 ${602 + i * 8}h88"/>`).join("")}
      <path d="M165 600V646 M195 600V646"/>
      <path class="court" d="M34 536H326V598H34Z"/>
      <path d="M38 542H94V592H38Z M266 542H322V592H266Z"/>
      ${Array.from({ length: 5 }, (_, i) => `<path d="M136 ${504 + i * 7}h88"/>`).join("")}
      <path d="M165 502V534 M195 502V534"/>
      <path class="court" d="M24 284H336V502H24Z"/>
      <path d="M32 292H328V494H32Z M150 298H210L222 310V344L210 356H150L138 344V310Z"/>
      ${hall(180, 326, 1.05)}
      <path stroke-dasharray="3 2" d="M148 363H212"/>
      ${Array.from({ length: 7 }, (_, i) => `<path d="M84 ${296 + i * 7}h38 M238 ${296 + i * 7}h38"/>`).join("")}
      <path d="M48 364l8 -40 8 40z M296 364l8 -40 8 40z"/>
      <path class="court" d="M28 238H332V284H28Z"/>
      <path d="M36 262H134 M226 262H324"/>
      ${Array.from({ length: 7 }, (_, i) => `<path d="M136 ${190 + i * 7}h88"/>`).join("")}
      <path class="court" d="M16 14H344V186H16Z"/>
      <path d="M24 22H336V146H24Z"/>
      ${hall(180, 128, 1.75)}
      ${grove(48, 260)}${grove(312, 260)}${grove(64, 518)}${grove(296, 518)}`,
  },
  "thien-mu": {
    ground: `
      <path class="water" d="M0 515Q180 492 360 515V560H0Z"/>
      <path class="court" d="M32 12H328V425L202 484H158L32 425Z"/>
      <path d="M39 19H321V421L200 477H160L39 421Z"/>
      <path d="M32 302H155M205 302H328M32 308H155M205 308H328"/>
      ${hall(180, 301, 0.85)}
      <path d="M122 163H238V228H122Z M128 169H232V222H128Z"/>
      ${hall(180, 195, 1.42)}
      ${hall(57, 116, 0.72)}${hall(81, 403, 0.8)}${hall(279, 403, 0.8)}
      ${Array.from({ length: 7 }, (_, i) => hall(180, 419 - i * 12, 0.87 - i * 0.09))}
      <path fill="white" d="M158 484H202V546H158Z"/>
      ${Array.from({ length: 5 }, (_, i) => `<path d="M158 ${489 + i * 5}h44"/>`).join("")}
      ${grove(275, 64)}${grove(278, 150)}${grove(280, 208)}${grove(68, 218)}${grove(178, 123)}`,
  },
  "an-dinh": {
    ground: `
      <path class="water" d="M0 483Q180 475 360 483V520H0Z"/>
      <path class="court" d="M21 13H339V454H21Z"/>
      <path d="M29 21H331V446H29Z M152 251H208V446H152Z M62 109H298V249H62Z M74 119H286V239H74Z"/>
      <path stroke-dasharray="4 3" d="M116 25H244V79H116Z M131 38H229V67H131Z"/>
      <polygon fill="white" points="168,316 192,316 208,332 208,356 192,372 168,372 152,356 152,332"/>
      <circle cx="180" cy="344" r="22"/>
      ${hall(180, 429, 0.95)}${hall(180, 229, 1.5)}
      ${grove(65, 62)}${grove(286, 61)}${grove(72, 352)}${grove(284, 352)}`,
  },
  "quoc-hoc": {
    ground: `
      <path class="water" d="M0 465Q180 457 360 465V508H0Z"/>
      <path class="court" d="M18 20H342V337H18Z M154 419H206V458H154Z"/>
      <path d="M0 383H360 M0 410H360 M26 28H334V329H26Z M273 326H313V340H273Z M164 222H196V329H164Z M86 209H274V235H86Z"/>
      <circle fill="white" cx="180" cy="222" r="25"/><circle cx="180" cy="222" r="18"/>
      ${[38, 280].map((x) => `<path d="M${x} 54h42v219h-42Z M${x + 6} 60h30v207h-30Z"/>`).join("")}
      ${hall(180, 323)}${hall(180, 50, 1.6)}${grove(127, 275)}${grove(237, 275)}`,
  },
  "bao-tang-co-vat": {
    ground: `

      <path class="court" d="M10 10H330V270H10Z M375 10H481V111H375Z M549 93H687V186H549Z"/>
      <path d="M146 270V306H194V270 M146 282H194 M146 294H194 M146 306V595 M194 306V595"/>
      ${[0, 1].map(side => `<g transform="translate(${side * 340} 0) scale(${side ? -1 : 1} 1)">
        <path d="M59 307H101Q101 329 80 329T59 307Z M63 307V301H69V307 M91 307V301H97V307"/>
        <rect x="35" y="374" width="90" height="126" rx="10" fill="var(--lam-nhat)"/>
        <path d="M44 393l64 20 -4 11 -64 -20z M59 411v14h24v-6 M44 454l64 20 -4 11 -64 -20z M59 472v14h24v-6"/>
      </g>`).join("")}
      ${grove(372, 417)}${grove(594, 418)}${grove(65, 557)}${grove(274, 557)}`,
  },
};

function hall(x, y, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path fill="white" d="M-24 0H24V14H-24Z"/>
    <path d="M-19 1V14M-11 1V14M11 1V14M19 1V14M-29 14H29M-32 17H32"/>
    <path fill="currentColor" d="M-33 -6Q-22 0 -16 -13H16Q22 0 33 -6L26 0H-26Z"/>
    <path d="M-20 -17Q-15 -14 -10 -16H10Q15 -14 20 -17"/>
  </g>`;
}
function grove(x, y) {
  return `<g transform="translate(${x} ${y})">${[
    [-16, 6],
    [15, 1],
    [0, -9],
  ]
    .map(
      ([dx, dy]) => `
    <g transform="translate(${dx} ${dy})"><path fill="white" d="M0 8C-18 8 -11 -14 0 -18C11 -14 18 8 0 8Z"/><path d="M0 16V-7M0 2L6 -4M0 5L-5 0"/></g>`,
    )
    .join("")}</g>`;
}

export function routeMap(site, markers) {
  const plan = planFor(site);
  if (!plan || !plans[site.id])
    return (
      "<p>Sơ đồ đang cập nhật</p>" +
      site.items
        .map(
          (i) =>
            `<button class="block py-3" data-open-item="${i.id}">${i.order}. ${i.title}</button>`,
        )
        .join("")
    );
  const { height, width = 360, stops } = plan;
  const { ground, axial } = plans[site.id];
  const points = stops.flatMap((s) => [...(s.via ?? []), s.point]);
  // Keep the shoe pickup leg distinct where it meets the entrance path.
  const pickup = site.id === "bao-tang-co-vat" ? stops.find(s => s.id === "bt-06") : null;
  // Inside the hall, numbers alone indicate viewing order.
  const entrance = stops.find(s => s.id === "bt-02");
  const start = pickup ? points.indexOf(pickup.via[0]) - 1 : -1;
  const end = pickup ? points.indexOf(pickup.via[3]) : -1;
  const buildLegs = () => {
    const out = [];
    let current = [];
    for (const s of stops) {
      if (s.gap) {
        if (current.length > 1) out.push(current);
        current = [s.point];
      } else {
        current.push(...(s.via ?? []), s.point);
      }
    }
    if (current.length > 1) out.push(current);
    return out;
  };
  const legs = pickup && entrance
    ? [points.slice(0, points.indexOf(entrance.point) + 1), points.slice(start, end + 1), points.slice(end)]
    : buildLegs();
  const groups = stops
    .map((s, i) => {
      if (i && s.anchorId === stops[i - 1].anchorId) return "";
      const members = stops.filter((t) => t.anchorId === s.anchorId);
      if (members.length < 2) return "";
      if (site.id === "bao-tang-co-vat") return `<rect x="15" y="15" width="310" height="250" rx="6" fill="var(--lam-nhat)" fill-opacity=".65" stroke="currentColor" stroke-dasharray="3 3"/><g fill="none" stroke="currentColor" stroke-width="1.5" opacity=".34">${hall(170,137,1.12)}</g>`;
      if (site.id === "khai-dinh" && s.anchorId === "sân chầu") return `<rect x="44" y="440" width="272" height="58" rx="6" fill="var(--lam-nhat)" fill-opacity=".65" stroke="currentColor" stroke-dasharray="3 3"/>`;
      const xs = members.map((t) => t.point[0]),
        ys = members.map((t) => t.point[1]);
      return `<rect x="${Math.min(...xs) - 45}" y="${Math.min(...ys) - 24}" width="${Math.max(...xs) - Math.min(...xs) + 90}" height="${Math.max(...ys) - Math.min(...ys) + 62}" rx="6" fill="var(--lam-nhat)" fill-opacity=".65" stroke="currentColor" stroke-dasharray="3 3"/>`;
    })
    .join("");
  return `<div class="walk"><div class="map-frame">
  <button type="button" class="map-view" data-overview aria-pressed="false" aria-label="Xem toàn cảnh" title="Xem toàn cảnh">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
      <path d="M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15"/>
      <path d="M3 9H9V3 M15 3V9H21 M21 15H15V21 M9 21V15H3"/>
    </svg>
  </button>
  <div class="walk-scroll"><div class="route-map" data-site="${site.id}" role="group" aria-label="Lộ trình ${site.name}" style="aspect-ratio:${width}/${height};--overview-width:${52 * width / height}dvh">
    <svg viewBox="0 0 ${width} ${height}" aria-hidden="true" preserveAspectRatio="none">
      <g fill="none" stroke="currentColor" stroke-width="1.5" opacity=".42">${ground}</g>${groups}
      ${legs.map((leg, n) => {
        const line = leg.join(" ");
        return `<g color="${pickup && n === 1 ? "var(--do-son)" : "inherit"}">
      <polyline points="${line}" fill="none" stroke="white" stroke-width="8" stroke-linejoin="round"/>
      <polyline points="${line}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 6"/>
      ${leg
        .slice(1)
        .map(([x, y], i) => {
          const [a, b] = leg[i];
          // On the U-shaped walk, show only the final turn toward Nhà Tế Tửu.
          const toHouse = pickup && n === 2 && i >= leg.length - 4;
          if (toHouse && i !== leg.length - 2) return "";
          const arrowY = toHouse ? b + (y - b) * 0.25 : (y + b) / 2;
          if ((pickup && n === 1 && x !== a) || Math.hypot(x - a, y - b) < (pickup && n === 2 ? 60 : 68)) return "";
          return `<path transform="translate(${(x + a) / 2} ${arrowY}) rotate(${(Math.atan2(y - b, x - a) * 180) / Math.PI})" d="M-6 -7L6 0L-6 7Z" fill="currentColor"/>`;
        })
        .join("")}
      </g>`;
      }).join("")}
    </svg>
    ${stops
      .map(({ id, point: [x, y] }, i) => {
        const index = site.items.findIndex((t) => t.id === id);
        const title = site.items[index].title,
          order = i + 1;
        const { kind, status, next } = markers[index];
        return `<button type="button" data-open-item="${id}" class="route-stop ${kind} ${site.id === "thien-mu" && (i === 0 || i === 3) ? "east" : axial ? (i % 2 ? "west" : "east") : ""}" style="left:${(100 * x) / width}%;top:${(100 * y) / height}%" ${next ? 'aria-current="step"' : ""} aria-label="${order}. ${title} · ${status}">
        <b>${order}</b><span>${title}</span>
      </button>`;
      })
      .join("")}
  </div></div></div>
  <p class="text-xs mt-2">Chạm số để mở trạm.</p></div>`;
}
