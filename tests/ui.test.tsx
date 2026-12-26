// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import * as storage from "../app/src/storage";
import { App } from "../app/src/main";
it("protects pending and single-fail DOM and retries a failed write", async () => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  const t = storage.fresh();
  t.screen = "board";
  t.open = "mm-01";
  await storage.save(t);
  render(<App />);
  const item = storage.board.items[0];
  const right = item.challenge.answerIndex;
  const wrong = (right + 1) % 4;
  await screen.findByText(item.challenge.question);
  expect(document.body.innerHTML).not.toContain(item.answerKey[0][1]);
  expect(document.body.innerHTML).not.toContain(item.decode);
  expect(
    document.querySelectorAll("[data-pick-option]"),
  ).toHaveLength(4);
  // First try wrong option with write failure + retry
  vi.spyOn(storage, "save").mockRejectedValueOnce(Error("quota"));
  fireEvent.click(document.querySelector(`[data-pick-option="${wrong}"]`)!);
  fireEvent.click(document.querySelector('[data-action="submit-answer"]')!);
  fireEvent.click(await screen.findByText("Thử lại"));
  await screen.findByText(/đã chọn chưa đúng/);
  // Anti-spoiler: still NO answerKey, decode, or correct-option badge after 1/2 wrong
  expect(document.body.innerHTML).not.toContain(item.answerKey[0][1]);
  expect(document.body.innerHTML).not.toContain(item.decode);
  expect(document.body.innerHTML).not.toContain("Đáp án chuẩn tại hiện trường");
  expect(document.body.innerHTML).not.toContain(">Đáp án đúng<");
  // Partner rescues with all 4 options intact
  fireEvent.click(screen.getByText(/Chuyển sang máy/));
  await screen.findByText(/Lượt cứu ô:/);
  expect(document.querySelectorAll("[data-pick-option]:not([disabled])")).toHaveLength(4);
  expect(document.body.innerHTML).not.toContain(item.answerKey[0][1]);
  expect(document.body.innerHTML).not.toContain(item.decode);
  fireEvent.click(document.querySelector(`[data-pick-option="${right}"]`)!);
  fireEvent.click(document.querySelector('[data-action="submit-answer"]')!);
  await screen.findByText("Giải mã câu chuyện");
  expect((await storage.load()).entries["mm-01"].stampedBy).toBe("p2");
});
it("upgrades an existing Minh Mang trial without replacing its notes or stamps", () => {
  const t = storage.fresh();
  const entries = Object.fromEntries(
    storage.board.items.map((i) => [i.id, t.entries[i.id]]),
  );
  entries["mm-01"].playerStatus.p1 = "passed";
  entries["mm-01"].stampedBy = "p1";
  entries["mm-01"].notes.p1 = "Ghi chú riêng";
  const legacy = { ...t, version: 1, entries, screen: "board", open: "mm-01" };
  const upgraded = storage.restore(legacy);
  expect(upgraded.site).toBe("minh-mang");
  expect(upgraded.open).toBe("mm-01");
  expect(upgraded.entries).toMatchObject(entries);
  expect(Object.keys(upgraded.entries)).toHaveLength(97);
  expect(upgraded.entries["dn-01"].stampedBy).toBeNull();
  expect(() => storage.restore({ ...legacy, entries: {} })).toThrow();
});
it("upgrades a 0.3.2 trial (79 stations) to 0.5.0 (97 stations) preserving stamps, notes and ratings", () => {
  const t = storage.fresh();
  const entries = { ...t.entries };
  for (const id of Object.keys(entries)) {
    if (/^(ad|qh|bt)-\d{2}$/.test(id)) delete entries[id];
  }
  expect(Object.keys(entries)).toHaveLength(79);
  entries["mm-01"].playerStatus.p1 = "passed";
  entries["mm-01"].stampedBy = "p1";
  entries["mm-01"].notes.p1 = "Ghi chú 0.3.2";
  entries["cu-01"].ratings = { p1: 5, p2: 4 };
  const legacy = { ...t, version: 2, contentVersion: "0.3.2", entries };
  const upgraded = storage.restore(legacy);
  expect(upgraded.contentVersion).toBe("0.5.0");
  expect(Object.keys(upgraded.entries)).toHaveLength(97);
  expect(upgraded.entries["mm-01"].stampedBy).toBe("p1");
  expect(upgraded.entries["mm-01"].notes.p1).toBe("Ghi chú 0.3.2");
  expect(upgraded.entries["cu-01"].ratings).toEqual({ p1: 5, p2: 4 });
  for (const id of ["ad-01", "qh-01", "bt-01"]) {
    expect(upgraded.entries[id].stampedBy).toBeNull();
    expect(upgraded.entries[id].playerStatus).toEqual({
      p1: "pending",
      p2: "pending",
    });
  }
  const incomplete = { ...entries };
  delete incomplete["dn-01"];
  expect(() =>
    storage.restore({ ...legacy, entries: incomplete }),
  ).toThrow();
});
it("upgrades a 0.4.0 trial (97 stations) to 0.5.0 and resets legacy reviewing status to pending", () => {
  const t = storage.fresh();
  const entries = {
    ...t.entries,
    "mm-01": {
      ...t.entries["mm-01"],
      stampedBy: "p1" as const,
      playerStatus: { p1: "passed" as const, p2: "pending" as const },
    },
    "mm-02": {
      ...t.entries["mm-02"],
      playerStatus: { p1: "reviewing", p2: "pending" },
    },
  };
  const legacy = { ...t, version: 2, contentVersion: "0.4.0", entries };
  const upgraded = storage.restore(legacy);
  expect(upgraded.contentVersion).toBe("0.5.0");
  expect(upgraded.entries["mm-01"].stampedBy).toBe("p1");
  expect(upgraded.entries["mm-02"].playerStatus.p1).toBe("pending");
  expect(() =>
    storage.restore({ ...t, entries }),
  ).toThrow();
});
it("updates option selection and submit button even when note input is focused", async () => {
  const t = storage.fresh();
  t.screen = "board";
  t.open = "mm-01";
  await storage.save(t);
  render(<App />);
  const input = (await screen.findByPlaceholderText(
    "Ghi chú riêng (tùy chọn)...",
  )) as HTMLInputElement;
  input.focus();
  fireEvent.input(input, { target: { value: "Đang ghi chú" } });
  expect(document.activeElement).toBe(input);
  const submitBefore = document.querySelector(
    '[data-action="submit-answer"]',
  ) as HTMLButtonElement;
  expect(submitBefore.disabled).toBe(true);
  fireEvent.click(document.querySelector('[data-pick-option="0"]')!);
  const submitAfter = document.querySelector(
    '[data-action="submit-answer"]',
  ) as HTMLButtonElement;
  expect(submitAfter.disabled).toBe(false);
  expect(submitAfter.textContent).toContain("Chốt đáp án A");
});
it("renders accurate Seals and Recap states for 8 sites and unrated cuisine", async () => {
  const t = storage.fresh();
  t.screen = "seals";
  for (const id of ["dn-01", "dn-02", "dn-03", "dn-04", "dn-05"]) {
    t.entries[id].stampedBy = "p1";
    t.entries[id].playerStatus.p1 = "passed";
  }
  await storage.save(t);
  render(<App />);
  await screen.findByText("8 khu di tích");
  const unlocked = document.querySelector(
    '[data-open-diploma="khai-mo"]',
  ) as HTMLElement;
  const locked = document.querySelector(
    '[data-open-diploma="noi-cung"]',
  ) as HTMLElement;
  expect(unlocked.style.border).toContain("var(--lam)");
  expect(locked.style.border).toContain("var(--vien)");

  fireEvent.click(document.querySelector('[data-phone-nav="recap"]')!);
  await screen.findByText("Chưa chấm sao món Huế nào");
  expect(document.body.innerHTML).toContain("Bún bò Huế · Ẩm thực");
  expect(document.body.innerHTML).not.toContain("Bún bò Huế · 5★");
});

import { CodexView } from "../app/src/CodexView";
import { normalize, stations, opened } from "../app/src/codex";
import book from "../data/hue-codex.json";
import content from "../data/hue-stations.json";
it("checks codex references and both resolution paths", () => {
  expect(normalize(" ĐẠI Nội ")).toBe("dai noi");
  expect(book.sites.map((s) => s.siteId)).toEqual(
    content.historicalSites.map((s) => s.id),
  );
  expect(new Set(book.terms.map((t) => t.term)).size).toBe(12);
  const ids = new Set(stations.map((i) => i.id));
  expect(ids.size).toBe(97);
  for (const term of book.terms) {
    for (const id of [...term.stations, ...term.unlockAfter])
      expect(ids.has(id)).toBe(true);
  }
  const trip = storage.fresh();
  const e = trip.entries["ar-04"];
  e.playerStatus.p1 = "failed";
  const view = () => (
    <CodexView
      trip={trip}
      onOpenSite={vi.fn()}
      onOpenStation={vi.fn()}
      onExplore={vi.fn()}
    />
  );
  const v = render(view());
  fireEvent.click(v.getByText("Từ điển"));
  const desc = content.dictionaryTabs.kientruc.entries[1].desc;
  expect(v.container.innerHTML).not.toContain(desc);
  fireEvent.click(v.getByText("Giải mã"));
  expect(v.container.innerHTML).not.toContain("Pháp lam");
  expect(opened(trip.entries)).toHaveLength(0);
  e.playerStatus.p2 = "passed";
  e.stampedBy = "p2";
  trip.entries["dn-03"].playerStatus = { p1: "failed", p2: "failed" };
  v.rerender(view());
  expect(opened(trip.entries)).toHaveLength(2);
  expect(v.container.textContent).toContain("✕ Ô khóa");
  fireEvent.click(v.getByText("Từ điển"));
  expect(v.container.textContent).toContain(desc);
  v.unmount();
});
