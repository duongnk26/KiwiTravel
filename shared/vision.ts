export type VisionCoverage = "full" | "partial" | "none";

export type VisionSource = {
  label: string;
  url?: string;
  tier?: 1 | 2;
};

export type VisionEvent =
  | { type: "beat1_delta"; text: string }
  | {
      type: "beat1_done";
      coverage: VisionCoverage;
      matchedDocIds: string[];
      sources: VisionSource[];
      willSearch: boolean;
    }
  | { type: "beat2_start"; query: string }
  | { type: "beat2_delta"; text: string }
  | {
      type: "beat2_done";
      sources: VisionSource[];
      timedOut?: boolean;
      error?: string;
    }
  | { type: "error"; message: string };

export const VALID_VISION_SITES = [
  "common",
  "dai-noi",
  "minh-mang",
  "tu-duc",
  "khai-dinh",
  "thien-mu",
  "an-dinh",
  "quoc-hoc",
  "bao-tang-co-vat",
  "architecture",
  "cuisine",
  "lifestyle",
] as const;

export type VisionSiteId = (typeof VALID_VISION_SITES)[number];
