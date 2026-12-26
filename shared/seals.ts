import {
  other,
  getBoardStats,
  type PlayerId,
  type StationProgress,
} from "./game";
import data from "../data/hue-stations.json" with { type: "json" };
type Entries = Record<
  string,
  StationProgress & { ratings?: Partial<Record<PlayerId, number>> }
>;
export function rescues(e: Entries, p: PlayerId) {
  return Object.values(e).filter(
    (x) => x.stampedBy === p && x.playerStatus[other(p)] === "failed",
  ).length;
}
const boards = [
  ...data.historicalSites,
  ...Object.values(data.extraCategories),
];
export function diplomas(e: Entries) {
  const stats = boards.map((b) => ({ b, ...getBoardStats(b, e) }));
  const done = stats.reduce((n, x) => n + x.done, 0);
  const count = (id: string) => stats.find((x) => x.b.id === id)!.done;
  const line = (label: string, value: number, target: number) => ({
    label,
    value,
    target,
  });
  const [intro, deep, pair, end] = [
    "Nhập môn",
    "Chuyên sâu",
    "Song hành",
    "Kết chuyến",
  ];
  function award(
    id: string,
    title: string,
    rank: string,
    lines: ReturnType<typeof line>[],
    any = false,
    details = "",
  ) {
    const met = ({ value, target }: ReturnType<typeof line>) => value >= target;
    return {
      id,
      title,
      rank,
      lines,
      any,
      details,
      unlocked: any ? lines.some(met) : lines.every(met),
    };
  }
  function sites(
    id: string,
    title: string,
    start: number,
    stop: number,
    min: number,
  ) {
    const group = stats.slice(start, stop);
    return award(
      id,
      title,
      deep,
      [
        line(
          "Khu đạt " + min + " ấn",
          group.filter((x) => x.done >= min).length,
          2,
        ),
      ],
      false,
      group.map((x) => x.b.shortName + " " + x.done + "/" + min).join(" · "),
    );
  }
  return [
    award(
      "khai-mo",
      "Khai Mở Cố Đô",
      intro,
      [
        line(
          "Đường Bingo",
          stats.reduce((n, x) => n + x.won.length, 0),
          1,
        ),
        line("Dấu ấn", done, 5),
      ],
      true,
    ),
    award("noi-cung", "Quốc Sử Biên Tu", deep, [
      line("Ấn Đại Nội", count("dai-noi"), 8),
    ]),
    sites("tam-lang", "Thông Hiểu Tam Lăng", 1, 4, 4),
    sites("di-san-moi", "Hương Giang Cổ Tự & Học Phủ", 4, 8, 3),
    award("cong-bo", "Công Bộ Thị Lang", deep, [
      line("Ấn Kiến trúc", count("architecture"), 5),
    ]),
    award("ngu-thien", "Tinh Hoa Thượng Thiện", deep, [
      line("Ấn Ẩm thực", count("cuisine"), 5),
      line(
        "Món đã chấm sao",
        data.extraCategories.cuisine.items.filter((i) =>
          Object.values(e[i.id].ratings ?? {}).some(Boolean),
        ).length,
        3,
      ),
    ]),
    award("dong-tam", "Đồng Tâm Cứu Ấn", pair, [
      line("Lần cứu ô", rescues(e, "p1") + rescues(e, "p2"), 2),
    ]),
    award("tri-ky", "Tri Kỷ Cố Đô", pair, [
      line("Dấu ấn", done, 25),
      line("Ấn Nhịp sống", count("lifestyle"), 3),
    ]),
    award("tam-hoi", "Tam Hội Kinh Kỳ", end, [
      line("Bảng có Bingo", stats.filter((x) => x.won.length).length, 3),
    ]),
    award("toan-thu", "Kinh Kỳ Toàn Thư", end, [line("Dấu ấn", done, 50)]),
  ];
}
export type Diploma = ReturnType<typeof diplomas>[number];
