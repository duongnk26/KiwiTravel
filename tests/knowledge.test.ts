import { describe, expect, it } from "vitest";
import {
  formatKnowledgeForPrompt,
  selectKnowledgeForSite,
  type KnowledgeDoc,
} from "../shared/knowledge";

const sampleSiteDocs: KnowledgeDoc[] = [
  {
    id: "kb-dn-01",
    tier: 1,
    siteId: "dai-noi",
    stationId: "dn-01",
    title: "Kỳ Đài",
    visualClues: ["Cột cờ & Cửu Vị Thần Công"],
    facts: "Kỳ Đài có 3 tầng bệ chóp cụt chồng lên nhau và 9 khẩu Cửu Vị Thần Công.",
    safeSummary: "Kỳ Đài thuộc Đại Nội Huế. Tạm ẩn chi tiết đáp án.",
    sources: [{ label: "vietnamplus.vn" }],
  },
  {
    id: "kb-dn-02",
    tier: 1,
    siteId: "dai-noi",
    stationId: "dn-02",
    title: "Ngọ Môn",
    visualClues: ["5 lối vòm & Lầu Ngũ Phụng"],
    facts: "Ngọ Môn xây năm 1833 dưới thời Minh Mạng với 5 lối đi.",
    safeSummary: "Ngọ Môn thuộc Đại Nội Huế. Tạm ẩn chi tiết đáp án.",
    sources: [{ label: "hue.gov.vn" }],
  },
];

const sampleCommonDocs: KnowledgeDoc[] = [
  {
    id: "kb-common-1",
    tier: 1,
    siteId: "common",
    title: "Thuật ngữ kiến trúc Huế",
    visualClues: ["pháp lam"],
    facts: "Pháp lam là đồ đồng tráng men nhiều màu.",
    avoidErrors: ["Không nhầm với gốm men lam."],
    sources: [{ label: "Hồ sơ nội bộ" }],
  },
];

describe("knowledge anti-spoiler & formatting", () => {
  it("hides facts for pending stations and keeps resolved stations intact", () => {
    const selected = selectKnowledgeForSite(
      sampleSiteDocs,
      sampleCommonDocs,
      ["dn-01"],
    );
    const dn01 = selected.find((d) => d.id === "kb-dn-01")!;
    const dn02 = selected.find((d) => d.id === "kb-dn-02")!;

    expect(dn01.spoilerProtected).toBe(true);
    expect(dn01.visualClues).toEqual([]);
    expect(dn01.facts).not.toContain("3 tầng");
    expect(dn01.facts).not.toContain("9 khẩu");
    expect(dn02.spoilerProtected).toBeUndefined();
    expect(dn02.facts).toContain("1833");
  });

  it("formats prompt with avoidErrors and spoiler markers", () => {
    const selected = selectKnowledgeForSite(
      sampleSiteDocs,
      sampleCommonDocs,
      ["dn-01"],
    );
    const text = formatKnowledgeForPrompt(selected);
    expect(text).toContain("CHỐNG LỘ ĐÁP ÁN");
    expect(text).toContain("Tránh nhầm lẫn: Không nhầm với gốm men lam.");
  });
});
