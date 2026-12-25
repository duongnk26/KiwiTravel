import { planFor } from "../../shared/routes";
const plans = {
  "dai-noi": {
    ground: `
      <path class="water" d="M0 402H360V483H0Z"/>
      <path d="M9 10H351V436H9Z M14 15H346V431H14Z M114 24H245V235H114Z M24 178H106V412H24Z M21 22H106V163H21Z M253 21H336V194H253Z"/>
      <path class="water" d="M103 356H257V415H103Z"/>
      <path class="court" d="M157 478V218H203V478Z M116 281H242V345H116Z"/>
      ${hall(180, 240, 1.6)}${hall(180, 428, 1.9)}${hall(63, 194)}${hall(63, 109)}${hall(296, 26)}${hall(296, 129)}
      ${grove(292, 355)}${grove(60, 479)}${grove(293, 482)}
      <path d="M268 301H327V321H268Z M268 395H327V415H268Z M128 510H232L241 532H119Z"/> `,
  },
  "minh-mang": {
    axial: true,
    ground: `
      <circle cx="180" cy="35" r="31"/><circle cx="180" cy="35" r="27"/>
      <path class="water" d="M-5 31Q104 0 136 44Q180 116 224 44Q256 0 365 31V132Q282 77 222 144Q180 187 138 144Q78 77 -5 132Z"/>
      <path class="court" d="M170 59H190V462H170Z M65 215H295V303H65Z M89 341H271V435H89Z"/>
      <path d="M104 220H256V298H104Z M85 129H275V154H85Z M46 449H314"/>
      ${hall(180, 142, 1.3)}${hall(180, 240, 1.7)}${hall(180, 344)}${hall(180, 451, 1.5)}
      ${grove(51, 179)}${grove(310, 282)}${grove(48, 391)}`,
  },
  "tu-duc": {
    ground: `
      <path class="water" d="M268 469Q194 382 218 315T212 199Q176 136 244 151T367 105V415Q318 379 305 427T208 469Z"/>
      <path class="court" d="M271 254Q249 277 260 306T310 289T271 254Z M13 264H178V422H13Z"/>
      <path d="M27 277H145V405H27Z M19 193L85 77L156 113L113 212Z"/>
      <ellipse class="water" cx="203" cy="99" rx="45" ry="22"/>
      <circle cx="292" cy="43" r="36"/>
      ${hall(65, 346, 1.2)}${hall(184, 199)}${hall(150, 275)}${hall(94, 114)}
      ${grove(63, 43)}${grove(320, 386)}${grove(175, 190)}`,
  },
  "khai-dinh": {
    ground: `
      <path class="court" d="M12 15H348V180H12Z M29 260H331V390H29Z"/>
      <path d="M21 23H339V171H21Z M112 24V169M248 24V169 M38 267H322V382H38Z"/>
      ${[182, 390].map((y) => Array.from({ length: 10 }, (_, i) => `<path d="M128 ${y + i * 6}h104"/>`).join("")).join("")}
      ${hall(180, 134, 2)}${hall(280, 277)}
      ${grove(47, 213)}${grove(308, 213)}
      ${[60, 300].map((x) => `<path d="M${x} 344l6 -24 6 24z"/>`).join("")}`,
  },
  "thien-mu": {
    ground: `
      <path class="water" d="M0 363Q180 344 360 363V422H0Z"/>
      <path class="court" d="M30 93H330V343H30Z M165 342V387H195V342Z"/>
      <path d="M39 101H321V334H39Z M43 209H317 M116 119H243V195H116Z"/>
      ${hall(180, 149, 1.45)}${hall(66, 225)}
      ${[0, 1, 2, 3].map((i) => hall(180, 276 - i * 15, 1 - i * 0.14)).join("")}
      ${grove(47, 48)}${grove(273, 37)}${grove(282, 266)}${grove(76, 150)}`,
  },
  "an-dinh": {
    ground: `
      <path class="water" d="M0 378Q180 368 360 378V430H0Z"/>
      <path class="court" d="M24 18H336V356H24Z"/>
      <path d="M32 26H328V348H32Z M152 214H208V348H152Z M62 98H298V206H62Z"/>
      <path stroke-dasharray="4 3" d="M116 24H244V72H116Z"/>
      <polygon fill="white" points="168,248 192,248 208,264 208,288 192,304 168,304 152,288 152,264"/>
      <polygon points="172,256 188,256 200,268 200,284 188,296 172,296 160,284 160,268"/>
      ${hall(180, 344, 0.95)}${hall(180, 122, 1.5)}
      ${grove(58, 56)}${grove(302, 56)}${grove(56, 268)}${grove(304, 268)}`,
  },
  "quoc-hoc": {
    ground: `
      <path class="water" d="M0 384Q180 374 360 384V436H0Z"/>
      <path class="court" d="M22 32H338V306H22Z M154 352H206V374H154Z"/>
      <path d="M0 324H360 M0 342H360 M30 40H330V298H30Z M52 282H84V298H52Z M162 204H198V298H162Z M118 188H242V208H118Z"/>
      <circle fill="white" cx="180" cy="198" r="22"/><circle cx="180" cy="198" r="14"/>
      <path d="M36 52H214V128H36Z M236 96H326V184H236Z"/>
      ${hall(180, 286, 1.0)}${hall(100, 88, 1.25)}${hall(274, 134, 1.05)}
      ${grove(60, 186)}${grove(300, 232)}`,
  },
  "bao-tang-co-vat": {
    ground: `
      <path class="court" d="M24 22H336V386H24Z"/>
      <path d="M0 398H360 M0 416H360 M32 30H328V378H32Z M48 126H312V304H48Z M106 28H254V84H106Z M158 304H202V378H158Z"/>
      ${hall(180, 368, 0.9)}${hall(180, 206, 1.8)}${hall(180, 56, 1.1)}
      ${grove(54, 60)}${grove(306, 60)}${grove(56, 336)}${grove(304, 336)}`,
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
  const { height, stops, note } = plan;
  const { ground, axial } = plans[site.id];
  const points = stops.flatMap((s) => [...(s.via ?? []), s.point]);
  const line = points
    .flatMap(([x, y], i) => {
      const end = points[i + 1];
      return end
        ? [
            [x, y],
            [(x + end[0]) / 2, (y + end[1]) / 2],
          ]
        : [[x, y]];
    })
    .join(" ");
  const groups = stops
    .map((s, i) => {
      if (i && s.anchorId === stops[i - 1].anchorId) return "";
      const members = stops.filter((t) => t.anchorId === s.anchorId);
      if (members.length < 2) return "";
      const xs = members.map((t) => t.point[0]),
        ys = members.map((t) => t.point[1]);
      return `<rect x="${Math.min(...xs) - 45}" y="${Math.min(...ys) - 24}" width="${Math.max(...xs) - Math.min(...xs) + 90}" height="${Math.max(...ys) - Math.min(...ys) + 62}" rx="6" fill="var(--lam-nhat)" fill-opacity=".65" stroke="currentColor" stroke-dasharray="3 3"/>`;
    })
    .join("");
  return `<div class="walk"><div class="flex items-center justify-between text-xs gap-2"><p>${note}</p><button type="button" class="shrink-0 font-bold" data-zoom aria-pressed="false">Phóng to</button></div>
  <div class="walk-scroll"><div class="route-map" data-site="${site.id}" role="group" aria-label="Lộ trình ${site.name}" style="aspect-ratio:360/${height}">
    <svg viewBox="0 0 360 ${height}" aria-hidden="true" preserveAspectRatio="none">
      <g fill="none" stroke="currentColor" stroke-width="1.5" opacity=".42">${ground}</g>${groups}<defs><marker id="direction" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto"><path d="M0 0L4 2.5L0 5Z" fill="var(--lam)"/></marker></defs>
      <polyline points="${line}" fill="none" stroke="white" stroke-width="8" stroke-linejoin="round"/>
      <polyline points="${line}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 6" marker-mid="url(#direction)"/>
    </svg>
    ${stops
      .map(({ id, point: [x, y] }, i) => {
        const index = site.items.findIndex((t) => t.id === id);
        const title = site.items[index].title,
          order = i + 1;
        const { kind, status, next } = markers[index];
        return `<button type="button" data-open-item="${id}" class="route-stop ${kind} ${axial ? (i % 2 ? "west" : "east") : ""}" style="left:${(100 * x) / 360}%;top:${(100 * y) / height}%" ${next ? 'aria-current="step"' : ""} aria-label="${order}. ${title} · ${status}">
        <b>${order}</b><span>${title}</span>
      </button>`;
      })
      .join("")}
  </div></div><p class="text-xs mt-2">Nét đứt chỉ thứ tự tham quan. Lối đi cần kiểm tra theo biển tại chỗ.</p></div>`;
}
