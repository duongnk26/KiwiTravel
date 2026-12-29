import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const args = process.argv.slice(2);
const [id, prefix, size, rawName, output] = args;
assert(
  args.length === 5 && rawName.trim() && output,
  'Cú pháp: node draft.mjs ma-dia-diem xy 2x3 "Tên địa điểm" tep.json',
);
assert(
  /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id) && id !== "common",
  "Mã địa điểm không hợp lệ",
);
assert(/^[a-z]{2}$/.test(prefix), "Tiền tố gồm hai chữ cái thường");
assert(
  ["2x3", "3x3", "4x4"].includes(size),
  "Chọn số cột x số hàng: 2x3, 3x3 hoặc 4x4",
);
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const data = read("data/hue-stations.json");
const routes = read("data/hue-routes.json").sites;
const demo = read("fixtures/demo-progress.json");
const boards = [
  ...data.historicalSites,
  ...Object.values(data.extraCategories),
];
const name = rawName.trim().normalize();
assert(
  !(id in routes) &&
    boards.every(
      (b) =>
        b.id !== id &&
        b.name?.localeCompare(name, "vi", { sensitivity: "base" }) !== 0,
    ),
  "Địa điểm đã tồn tại",
);
const used = [
  ...boards.flatMap((b) => b.items.map((i) => i.id)),
  ...Object.keys(demo),
  ...Object.values(routes).flatMap((r) => r.stops.map((s) => s.id)),
];
assert(!used.some((key) => key.startsWith(prefix + "-")), "Tiền tố đã dùng");
const [cols, rows] = size.split("x").map(Number);
const items = Array.from({ length: cols * rows }, (_, n) => ({
  id: prefix + "-" + String(n + 1).padStart(2, "0"),
  order: n + 1,
  title: "",
  subtitle: "",
  icon: "gate",
  spot: "",
  decode: "",
  answerKey: [
    ["", ""],
    ["", ""],
  ],
  subTag: null,
  placeTag: "",
  quiz: null,
  factCheckStatus: "needs_verification",
  sources: [],
  factCheckTodo: "Kiểm chứng hiện trạng và sử liệu",
  infoType: "su_kien",
  challenge: { question: "", options: ["", "", "", ""], answerIndex: null },
}));
const board = { id, name, shortName: name, cols, rows, subtitle: "", items };
const route = {
  height: 432,
  note: "",
  sources: [],
  stops: items.map(({ id }) => ({
    id,
    anchorId: "",
    point: [],
    access: "field-check",
  })),
};
const progress = Object.fromEntries(
  items.map(({ id }) => [
    id,
    {
      stampedBy: null,
      ratings: {},
      hasPhoto: false,
      playerStatus: { p1: "pending", p2: "pending" },
      notes: { p1: "", p2: "" },
    },
  ]),
);
writeFileSync(
  output,
  JSON.stringify({ board, route, progress }, null, 2) + "\n",
  { flag: "wx" },
);
console.log(
  "Đã tạo bản nháp",
  output,
  "·",
  items.length,
  "trạm chưa kiểm chứng",
);
