import routes from "../data/hue-routes.json" with { type: "json" };
type Site = { id?: string; items: { id: string }[] };
export type RouteStop = {
  id: string;
  anchorId: string;
  point: number[];
  access: string;
  via?: number[][];
  gap?: boolean;
};
export type RoutePlan = {
  width?: number;
  height: number;
  note: string;
  sources: string[];
  stops: RouteStop[];
};
export function planFor(site: Site): RoutePlan | undefined {
  const plan = routes.sites[site.id as keyof typeof routes.sites] as
    | RoutePlan
    | undefined;
  if (
    !plan ||
    !Array.isArray(plan.stops) ||
    plan.stops.length !== site.items.length
  )
    return;
  const ids = new Set(site.items.map((t) => t.id));
  const valid = ([x, y]: number[]) =>
    x >= 0 && x <= (plan.width ?? 360) && y >= 0 && y <= plan.height;
  if (
    plan.stops.every(
      (s) =>
        ids.delete(s.id) &&
        Array.isArray(s.point) &&
        valid(s.point) &&
        (!("via" in s) || (Array.isArray(s.via) && s.via.every(valid))) &&
        (!("gap" in s) || typeof s.gap === "boolean"),
    )
  )
    return plan;
}
export function walkingOrder<T extends { id: string }>(site: {
  id?: string;
  items: T[];
}) {
  return (
    planFor(site)?.stops.map((s) => site.items.find((t) => t.id === s.id)!) ??
    site.items
  );
}
export function stepNumber(site: Site, id: string) {
  return walkingOrder(site).findIndex((t) => t.id === id) + 1;
}
