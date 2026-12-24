export const players = [
  { name: "Minh", seal: "round" },
  { name: "An", seal: "square" },
];
export const stations = [
  "Kỳ Đài",
  "Ngọ Môn",
  "Hành lang Tử Cấm Thành · Đại Nội Huế",
  "Tháp Phước Duyên",
];
export type Pin = {
  station: number;
  slot: number;
  src: string;
  status?: "pending" | "error";
};

// Local illustrations with different intrinsic aspect ratios for layout tests.
const scenes = [
  '<path d="M112 113V29" stroke="#14283a" stroke-width="3"/><path d="M114 30q18 -8 42 3v21q-22 -10 -42 -3" fill="#b8332b"/><path d="M55 134v-18h24v-12h66v12h24v18" fill="#38546a"/>',
  '<path fill="#994437" d="M42 135V94H182V135M79 95V61H145V95"/><path fill="#14283a" d="M25 95L54 78H170L199 95M61 62L92 46H132L163 62M99 135V118a13 13 0 0 1 26 0V135"/>',
  Array.from(
    { length: 7 },
    (_, i) =>
      `<path transform="translate(112 134) scale(${0.74 ** i})" d="M-97 0V-139H97V0" fill="none" stroke="#913e34" stroke-width="12"/>`,
  ).join(""),
  Array.from(
    { length: 7 },
    (_, i) =>
      `<g transform="translate(112 ${120 - i * 14}) scale(${1 - i * 0.07} 1)"><path fill="#9a5448" d="M-28 14V0H28V14"/><path fill="#14283a" d="M-37 1L-23 -5H23L37 1M-4 14V5H4V14"/></g>`,
  ).join(""),
];
export function sample(
  station: number,
  slot: number,
  status?: Pin["status"],
): Pin {
  const view = slot ? "0 16 224 132" : "50 0 124 170";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}">
    <rect width="224" height="170" fill="${slot ? "#c3ddec" : "#e3ecf6"}"/>
    <circle cx="${slot ? 56 : 145}" cy="38" r="18" fill="white"/>
    <path d="M0 86Q40 49 98 99T224 76V170H0" fill="#729ba5"/>
    <path d="M0 103Q80 132 224 91V170H0" fill="#265460"/>
    ${scenes[station]}
    <path d="M0 134H224V170H0" fill="#87b1bf"/>
    <path d="M25 140H145M118 149H208M70 160H136" stroke="white"/>
  </svg>`;
  return {
    station,
    slot,
    status,
    src: "data:image/svg+xml," + encodeURIComponent(svg),
  };
}

export const examples: Record<string, Pin[]> = {
  "Tổng hợp": [
    sample(0, 1),
    sample(1, 1),
    sample(1, 0),
    sample(2, 0),
    sample(3, 1),
    sample(3, 0),
  ],
  "Album trống": [],
  "Một ảnh": [sample(1, 1)],
  "Đủ cặp": [sample(1, 1), sample(1, 0)],
  "Chờ gửi": [sample(1, 0, "pending")],
  "Lỗi tải": [sample(1, 0, "error")],
};
