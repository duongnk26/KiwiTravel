import { describe, expect, it } from "vitest";
import {
  MetaStreamSplitter,
  runVisionTwoBeat,
  type streamGemini,
} from "../server/vision";
import type { KnowledgeBundle } from "../shared/knowledge";
import type { VisionEvent } from "../shared/vision";

const mockBundles: Record<string, KnowledgeBundle> = {
  "an-dinh": {
    siteId: "an-dinh",
    name: "Cung An Định",
    builtAt: "2026-12-26T00:00:00Z",
    docs: [
      {
        id: "kb-ad-01",
        tier: 1,
        siteId: "an-dinh",
        stationId: "ad-01",
        title: "Cổng chính Cung An Định",
        visualClues: ["cổng tam quan hai tầng", "khảm sành sứ"],
        facts: "Cổng tam quan 2 tầng, 3 lối đi, lập phủ năm 1902 bởi Phụng Hóa Công.",
        safeSummary: "Cổng chính Cung An Định — tạm ẩn chi tiết đáp án.",
        avoidErrors: ["Không phải vua Đồng Khánh lập năm 1902."],
        sources: [{ label: "hueworldheritage.org.vn" }],
      },
    ],
  },
  common: {
    siteId: "common",
    name: "Kiến thức nền Cố đô Huế",
    builtAt: "2026-12-26T00:00:00Z",
    docs: [
      {
        id: "kb-common-1",
        tier: 1,
        siteId: "common",
        title: "13 đời vua Nguyễn",
        visualClues: ["niên hiệu"],
        facts: "Triều Nguyễn gồm 13 đời vua từ 1802 đến 1945.",
        sources: [{ label: "TTBTDT Cố đô Huế" }],
      },
    ],
  },
};

const loadMockBundle = (siteId: string): KnowledgeBundle =>
  mockBundles[siteId] ?? { siteId, name: siteId, builtAt: "", docs: [] };

describe("MetaStreamSplitter", () => {
  it("strips delimiter and parses metadata even when split across chunks", () => {
    const splitter = new MetaStreamSplitter();
    const chunks = [
      "Đây là cổng chính ",
      "Cung An Định.\n---ME",
      "TA---\n{\"coverage\":\"full\",\"matchedDocIds\":[\"kb-ad-01\"],",
      "\"openSearchQuery\":null}",
    ];
    let emitted = "";
    for (const c of chunks) emitted += splitter.push(c);
    const { trailingText, meta } = splitter.finish();
    emitted += trailingText;

    expect(emitted.trim()).toBe("Đây là cổng chính Cung An Định.");
    expect(emitted).not.toContain("---META---");
    expect(meta).toEqual({
      coverage: "full",
      matchedDocIds: ["kb-ad-01"],
      openSearchQuery: null,
    });
  });
});

describe("runVisionTwoBeat", () => {
  it("stops after Beat 1 when coverage is full", async () => {
    const calls: unknown[] = [];
    const fakeStream: typeof streamGemini = async function* (
      _key,
      _model,
      payload,
    ) {
      calls.push(payload);
      yield { text: "Cổng tam quan Cung An Định.\n---META---\n" };
      yield {
        text: JSON.stringify({
          coverage: "full",
          matchedDocIds: ["kb-ad-01"],
          openSearchQuery: null,
        }),
      };
    };

    const events: VisionEvent[] = [];
    await runVisionTwoBeat(
      {
        siteId: "an-dinh",
        jpeg: "A".repeat(120),
        pendingStationIds: [],
        apiKey: "test-key",
        loadBundle: loadMockBundle,
        streamImpl: fakeStream,
      },
      (e) => events.push(e),
    );

    expect(calls).toHaveLength(1);
    expect(events.some((e) => e.type === "beat2_start")).toBe(false);
    const done1 = events.find((e) => e.type === "beat1_done");
    expect(done1).toMatchObject({
      type: "beat1_done",
      coverage: "full",
      willSearch: false,
      sources: [{ label: "hueworldheritage.org.vn", tier: 1 }],
    });
  });

  it("auto-runs Beat 2 with google_search when coverage is partial and enforces anti-spoiler", async () => {
    const calls: Array<{ system_instruction?: { parts?: Array<{ text?: string }> }; tools?: unknown[] }> = [];
    const fakeStream: typeof streamGemini = async function* (
      _key,
      _model,
      payload,
    ) {
      calls.push(payload as (typeof calls)[number]);
      if (calls.length === 1) {
        yield { text: "Hoa văn rồng khảm sứ, kho nội bộ chưa có tên hiện vật riêng.\n---META---\n" };
        yield {
          text: JSON.stringify({
            coverage: "partial",
            matchedDocIds: ["kb-ad-01"],
            openSearchQuery: "bức tranh tường lầu Khải Tường Cung An Định",
          }),
        };
      } else {
        yield {
          text: "Theo nguồn mở, đây là bức tranh phong cảnh lăng tẩm vẽ trên tường.",
          groundingSources: [
            { label: "Báo Thừa Thiên Huế", url: "https://example.com/an-dinh" },
          ],
        };
      }
    };

    const events: VisionEvent[] = [];
    await runVisionTwoBeat(
      {
        siteId: "an-dinh",
        jpeg: "A".repeat(120),
        pendingStationIds: ["ad-01"],
        apiKey: "test-key",
        loadBundle: loadMockBundle,
        streamImpl: fakeStream,
      },
      (e) => events.push(e),
    );

    expect(calls).toHaveLength(2);
    // Anti-spoiler check on Beat 1 prompt: ad-01 was pending so "3 lối đi" must NOT be in prompt
    const beat1Sys = calls[0].system_instruction?.parts?.[0]?.text ?? "";
    expect(beat1Sys).toContain("CHỐNG LỘ ĐÁP ÁN");
    expect(beat1Sys).not.toContain("3 lối đi");

    // Beat 2 must enable google_search and carry avoidErrors
    expect(calls[1].tools).toEqual([{ google_search: {} }]);
    const beat2Sys = calls[1].system_instruction?.parts?.[0]?.text ?? "";
    expect(beat2Sys).not.toContain("1902");
    expect(beat2Sys).toContain("Không tiết lộ đáp án");

    expect(events.map((e) => e.type)).toEqual([
      "beat1_delta",
      "beat1_done",
      "beat2_start",
      "beat2_delta",
      "beat2_done",
    ]);
    const done2 = events.find((e) => e.type === "beat2_done");
    expect(done2).toMatchObject({
      type: "beat2_done",
      sources: [{ label: "Báo Thừa Thiên Huế", url: "https://example.com/an-dinh" }],
    });
  });

  it("preserves Beat 1 when Beat 2 fails", async () => {
    let callNum = 0;
    const fakeStream: typeof streamGemini = async function* () {
      callNum++;
      if (callNum === 1) {
        yield { text: "Mô tả sơ bộ từ ảnh.\n---META---\n" };
        yield {
          text: JSON.stringify({
            coverage: "none",
            matchedDocIds: [],
            openSearchQuery: "cổ vật Huế",
          }),
        };
      } else {
        throw new Error("Search upstream error");
      }
    };

    const events: VisionEvent[] = [];
    await runVisionTwoBeat(
      {
        siteId: "an-dinh",
        jpeg: "A".repeat(120),
        pendingStationIds: [],
        apiKey: "test-key",
        loadBundle: loadMockBundle,
        streamImpl: fakeStream,
      },
      (e) => events.push(e),
    );

    expect(events.some((e) => e.type === "beat1_delta")).toBe(true);
    expect(events.some((e) => e.type === "beat1_done")).toBe(true);
    expect(events.some((e) => e.type === "beat2_start")).toBe(true);
    const done2 = events.find((e) => e.type === "beat2_done");
    expect(done2).toMatchObject({
      type: "beat2_done",
      error: "Search upstream error",
    });
  });
});
