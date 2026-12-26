import type { StationProgress, PlayerId } from "./game";
import { other } from "./game";
import data from "../data/hue-stations.json" with { type: "json" };
const { historicalSites: HISTORICAL_SITES, extraCategories: EXTRA_CATEGORIES } =
  data;
export function rescues(
  entries: Record<string, StationProgress>,
  player: PlayerId,
) {
  return Object.values(entries).filter(
    (e) => e.stampedBy === player && e.playerStatus[other(player)] === "failed",
  ).length;
}
export function diplomas(
  entries: Record<string, StationProgress>,
  totals: { done: number; totalBingos: number },
) {
  const dnDone = HISTORICAL_SITES[0].items.filter(
    (i) => entries[i.id].stampedBy,
  ).length;
  const tombsDone = ["minh-mang", "tu-duc", "khai-dinh"].filter(
    (sid) =>
      HISTORICAL_SITES.find((x) => x.id === sid)!.items.filter(
        (i) => entries[i.id].stampedBy,
      ).length >= 3,
  ).length;
  const arDone = EXTRA_CATEGORIES.architecture.items.filter(
    (i) => entries[i.id].stampedBy,
  ).length;
  const cuDone = EXTRA_CATEGORIES.cuisine.items.filter(
    (i) => entries[i.id].stampedBy,
  ).length;
  const lsDone = EXTRA_CATEGORIES.lifestyle.items.filter(
    (i) => entries[i.id].stampedBy,
  ).length;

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
