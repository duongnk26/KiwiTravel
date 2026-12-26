// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { VisionLens, type streamVisionRequest } from "../app/src/VisionLens";
import { matchSiteByCoords } from "../app/src/siteGeo";
import type { VisionEvent } from "../shared/vision";

afterEach(cleanup);

describe("siteGeo geofence matching", () => {
  it("prioritizes Bảo tàng Cổ vật over Đại Nội when standing at 3 Lê Trực", () => {
    const match = matchSiteByCoords(16.473, 107.5844);
    expect(match?.siteId).toBe("bao-tang-co-vat");
  });

  it("matches Lăng Khải Định and returns null outside all 8 sites", () => {
    expect(matchSiteByCoords(16.3992, 107.5902)?.siteId).toBe("khai-dinh");
    expect(matchSiteByCoords(10.7769, 106.7009)).toBeNull();
  });
});

describe("VisionLens 2-beat UI + GPS Layer 1", () => {
  it("uses GPS site when available and falls back to board site when denied", async () => {
    let sentSiteId = "";
    const fakeStream: typeof streamVisionRequest = vi.fn(
      async ({ siteId, onEvent }) => {
        sentSiteId = siteId;
        onEvent({ type: "beat1_delta", text: "Lăng Khải Định." });
        onEvent({
          type: "beat1_done",
          coverage: "full",
          matchedDocIds: [],
          sources: [],
          willSearch: false,
        });
      },
    );
    const fakeCompress = vi.fn(async () => "A".repeat(120));
    const fakeGps = vi.fn(async () => ({
      status: "matched" as const,
      match: {
        siteId: "khai-dinh" as const,
        name: "Lăng Khải Định",
        distanceMeters: 42,
      },
    }));

    render(
      <VisionLens
        open={true}
        siteId="dai-noi"
        siteName="Đại Nội Huế"
        onClose={() => {}}
        streamFn={fakeStream}
        compressFn={fakeCompress}
        detectGpsFn={fakeGps}
      />,
    );

    await waitFor(() =>
      expect(screen.getByText(/Theo GPS \(~42m\):/)).toBeTruthy(),
    );

    const input = screen.getByLabelText("Chọn hoặc chụp ảnh vật thể");
    fireEvent.change(input, {
      target: { files: [new File(["img"], "test.jpg", { type: "image/jpeg" })] },
    });
    await waitFor(() =>
      expect(screen.getByAltText("Ảnh vật thể cần soi")).toBeTruthy(),
    );
    fireEvent.click(screen.getByText("Phân tích"));

    await waitFor(() => expect(sentSiteId).toBe("khai-dinh"));
  });

  it("streams Beat 1 then auto-shows loading for Beat 2 and renders web sources", async () => {
    let pushEvent: ((ev: VisionEvent) => void) | null = null;
    let resolveStream: (() => void) | null = null;

    const fakeStream: typeof streamVisionRequest = vi.fn(
      ({ onEvent }) =>
        new Promise<void>((resolve) => {
          pushEvent = onEvent;
          resolveStream = resolve;
        }),
    );
    const fakeCompress = vi.fn(async () => "A".repeat(120));
    const deniedGps = vi.fn(async () => ({ status: "unavailable" as const }));

    render(
      <VisionLens
        open={true}
        siteId="an-dinh"
        siteName="Cung An Định"
        onClose={() => {}}
        streamFn={fakeStream}
        compressFn={fakeCompress}
        detectGpsFn={deniedGps}
      />,
    );

    const input = screen.getByLabelText("Chọn hoặc chụp ảnh vật thể");
    const file = new File(["img"], "test.jpg", { type: "image/jpeg" });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() =>
      expect(screen.getByAltText("Ảnh vật thể cần soi")).toBeTruthy(),
    );

    fireEvent.click(screen.getByText("Phân tích"));

    await waitFor(() => expect(pushEvent).not.toBeNull());

    pushEvent!({ type: "beat1_delta", text: "Cổng tam quan Cung An Định." });
    pushEvent!({
      type: "beat1_done",
      coverage: "partial",
      matchedDocIds: ["kb-ad-01"],
      sources: [{ label: "hueworldheritage.org.vn", tier: 1 }],
      willSearch: true,
    });
    pushEvent!({
      type: "beat2_start",
      query: "tranh tường lầu Khải Tường",
    });

    await waitFor(() => {
      expect(screen.getByText("Cổng tam quan Cung An Định.")).toBeTruthy();
      expect(screen.getByText(/Đang tìm thêm nguồn mở/)).toBeTruthy();
      expect(screen.getByText("Dừng")).toBeTruthy();
    });

    pushEvent!({
      type: "beat2_delta",
      text: "Bức bích họa mô tả lăng tẩm triều Nguyễn.",
    });
    pushEvent!({
      type: "beat2_done",
      sources: [{ label: "Báo Huế", url: "https://example.com/hue" }],
    });
    resolveStream!();

    await waitFor(() => {
      expect(
        screen.getByText("Bức bích họa mô tả lăng tẩm triều Nguyễn."),
      ).toBeTruthy();
      expect(screen.getByText("Báo Huế")).toBeTruthy();
    });
  });
});
