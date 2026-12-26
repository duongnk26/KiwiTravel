import { resolved } from "../../shared/game";
import { walkingOrder } from "../../shared/routes";
import { boards, type Trip } from "./storage";
export const stations = boards.flatMap((b) =>
  walkingOrder<{ id: string; title: string; decode: string }>(b).map(
    (item) => ({ ...item, area: b.id, name: b.name }),
  ),
);
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .trim();
export function opened(entries: Trip["entries"]) {
  return stations.filter((i) => resolved(entries[i.id]));
}
