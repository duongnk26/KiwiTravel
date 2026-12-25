import { z } from "zod";
import data from "../data/hue-stations.json" with { type: "json" };
const categories = data.extraCategories;
const stations = new Set(
  [...data.historicalSites, ...Object.values(categories)].flatMap((b) =>
    b.items.map((i) => i.id),
  ),
);
const base = {
  operationId: z.uuid(),
  stationId: z.string().refine((id) => stations.has(id)),
};
export const action = z
  .discriminatedUnion("action", [
    z.strictObject({
      ...base,
      action: z.literal("answer"),
      value: z.number().int().min(0).max(3),
    }),
    z.strictObject({
      ...base,
      action: z.literal("save_note"),
      value: z.string().max(1000),
    }),
    z.strictObject({
      ...base,
      action: z.literal("rate_food"),
      value: z.number().int().min(1).max(5),
    }),
  ])
  .refine(
    (a) =>
      a.action !== "rate_food" ||
      categories.cuisine.items.some((i) => i.id === a.stationId),
  );
