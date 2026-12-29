// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { it, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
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
  expect(document.querySelectorAll("[data-pick-option]")).toHaveLength(4);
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
  fireEvent.click(screen.getByText(/Đổi sang/));
  await screen.findByText(/^Đến lượt bạn cứu ô$/);
  expect(
    document.querySelectorAll("[data-pick-option]:not([disabled])"),
  ).toHaveLength(4);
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
  expect(Object.keys(upgraded.entries)).toHaveLength(103);
  expect(upgraded.entries["dn-01"].stampedBy).toBeNull();
  expect(() => storage.restore({ ...legacy, entries: {} })).toThrow();
});
it("upgrades a 0.3.2 trial (79 stations) to 0.7.0 (103 stations) preserving stamps, notes and ratings", () => {
  const t = storage.fresh();
  const entries = { ...t.entries };
  for (const id of Object.keys(entries)) {
    if (/^(ad|qh|bt)-\d{2}$|^td-1[012]$/.test(id)) delete entries[id];
  }
  expect(Object.keys(entries)).toHaveLength(79);
  entries["mm-01"].playerStatus.p1 = "passed";
  entries["mm-01"].stampedBy = "p1";
  entries["mm-01"].notes.p1 = "Ghi chú 0.3.2";
  entries["cu-01"].ratings = { p1: 5, p2: 4 };
  const legacy = { ...t, version: 2, contentVersion: "0.3.2", entries };
  const upgraded = storage.restore(legacy);
  expect(upgraded.contentVersion).toBe("0.7.0");
  expect(Object.keys(upgraded.entries)).toHaveLength(103);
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
  expect(() => storage.restore({ ...legacy, entries: incomplete })).toThrow();
});
it("upgrades a 0.4.0 trial (97 stations) to 0.7.0 and resets legacy reviewing status to pending", () => {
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
  for (const id of ["bt-07","bt-08","bt-09","td-10","td-11","td-12"]) Reflect.deleteProperty(entries, id);
  const legacy = { ...t, version: 2, contentVersion: "0.4.0", entries };
  const upgraded = storage.restore(legacy);
  expect(upgraded.contentVersion).toBe("0.7.0");
  expect(upgraded.entries["mm-01"].stampedBy).toBe("p1");
  expect(upgraded.entries["mm-02"].playerStatus.p1).toBe("pending");
  expect(() => storage.restore({ ...t, entries })).toThrow();
});
it("updates option selection and submit button even when note input is focused", async () => {
  const t = storage.fresh();
  t.screen = "board";
  t.open = "mm-01";
  await storage.save(t);
  render(<App />);
  const input = (await screen.findByLabelText(
    "Ghi chú riêng (tùy chọn)",
  )) as HTMLTextAreaElement;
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
  fireEvent.click(screen.getByRole("button", { name: "Bún bò Huế" }));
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
  expect(new Set(book.terms.map((t) => t.term)).size).toBe(26);
  const ids = new Set(stations.map((i) => i.id));
  expect(ids.size).toBe(103);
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

import { recap } from "../app/src/recap";
it("recap separates Hue dates, rescues, locks, personal notes and manually assigned photos", () => {
  const t = storage.fresh();
  t.startDate = "2026-12-26";
  for (const [id, time] of Object.entries({
    "dn-01": "2026-12-26T16:59:59Z",
    "dn-02": "2026-12-26T17:00:00Z",
    "mm-01": undefined,
    "td-01": "2026-12-31T12:00:00Z",
  })) {
    Object.assign(t.entries[id], {
      completedAt: time,
      stampedBy: "p1",
      playerStatus: { p1: "passed", p2: id === "dn-01" ? "failed" : "pending" },
    });
  }
  t.entries["dn-03"].playerStatus = { p1: "failed", p2: "failed" };
  t.entries["dn-03"].notes.p2 = "private";
  t.entries["cu-01"].ratings = { p1: 5 };
  t.entries["cu-02"].ratings = { p1: 5, p2: 5 };
  t.entries["cu-03"].ratings = { p1: 1, p2: 5 };
  const r = recap(t, [
    { id: "photo", slot: "p1", station: "dn-01", visitDay: 3 },
  ]);
  expect(r.timeline.map((d) => [d.day, d.count, d.pics.length])).toEqual([
    [1, 1, 0],
    [2, 1, 0],
    [3, 0, 1],
    [null, 2, 0],
  ]);
  expect([r.one, r.two, r.done, r.notes.length]).toEqual([1, 0, 4, 0]);
  expect(r.favorite?.id).toBe("cu-02");
  expect(r.contrast?.id).toBe("cu-03");
  expect(r.food.map((i) => i.avg)).toEqual([5, 5, 3]);
  for (const e of Object.values(t.entries))
    Object.assign(e, {
      stampedBy: "p1",
      playerStatus: { p1: "passed", p2: "pending" },
    });
  expect(recap(t).done).toBe(103);
  expect(recap(t).earned).toHaveLength(9);
  t.entries["dn-01"].playerStatus.p2 = "failed";
  t.entries["dn-02"].playerStatus.p2 = "failed";
  expect(recap(t).earned).toHaveLength(10);
});

it("checks all dictionary groups, sources and answer gates", () => {
  const t = storage.fresh();
  expect(
    book.groups.map((g) => book.terms.filter((x) => x.group === g.id).length),
  ).toEqual([8, 4, 3, 3, 4, 4]);
  const view = () => (
    <CodexView
      trip={t}
      onOpenSite={vi.fn()}
      onOpenStation={vi.fn()}
      onExplore={vi.fn()}
    />
  );
  const v = render(view());
  fireEvent.click(v.getByText("Từ điển"));
  for (const x of book.terms) {
    expect(x.sources.length).toBeGreaterThan(0);
    for (const id of x.unlockAfter) t.entries[id].playerStatus.p1 = "failed";
  }
  v.rerender(view());
  for (const x of book.terms.filter((x) => x.unlockAfter.length))
    expect(v.container.innerHTML).not.toContain(x.description);
  for (const e of Object.values(t.entries))
    if (e.playerStatus.p1 === "failed") e.playerStatus.p2 = "failed";
  v.rerender(view());
  for (const x of book.terms)
    expect(v.container.textContent).toContain(x.description);
  v.unmount();
});

it("keeps original questions on review and rescue, including after reload", async () => {
  const { renderPages } = await import("../app/src/views.js");
  const { applyAnswer } = await import("../shared/game");
  const { default: original } = await import("../data/hue-questions-v1.json");
  const t = storage.fresh();
  for (const id of ["tm-01","tm-02","tm-06","cu-01"] as const) {
    const old = original[id].challenge;
    const current = storage.boards.flatMap(b => b.items.map(i => ({id:i.id,challenge:i.challenge}))).find(i => i.id === id)!.challenge;
    const right = current.answerIndex;
    expect(old.answerIndex).toBe(right);
    const empty = t.entries[id];
    const sheet = (entry: typeof empty) => renderPages({
      screen: "board", activeSiteId: "thien-mu", activeSection: id.startsWith("cu") ? "cuisine" : "history",
      historyViewMode: "grid", players: {
        p1: { name: "Minh", charId: t.profiles.p1.char },
        p2: { name: "An", charId: t.profiles.p2.char },
      }, activePlayer: "p2", editingSlot: "p2", openItemId: id,
      entries: storage.restore({...t, entries:{...t.entries,[id]:entry}}).entries,
      dropdownOpen: false, cuisineFilter: "all", selectedOption: null,
      editingNoteId: null, draftObs: {}, photoCount: 0, waiting: 0, online: true, canSwitch: false,
    }).sheet;
    const fresh = applyAnswer(empty,"p2",right,right);
    const { questionVersion: version, ...legacy } = fresh;
    expect(version).toBe(2);
    expect(sheet(empty)).toContain(current.question);
    expect(sheet(fresh)).toContain(current.question);
    expect(sheet(legacy)).toContain(old.question);
    for (const option of old.options) expect(sheet(legacy)).toContain(option);
    const miss = applyAnswer(empty,"p1",(right+1)%4,right);
    delete miss.questionVersion;
    expect(sheet(miss)).toContain(old.question);
    expect(sheet(miss)).not.toContain(original[id].answerKey[0][1]);
    expect(sheet(applyAnswer(miss,"p2",right,right))).toContain(old.question);
  }
});

it("adds three museum stops and three Tự Đức stops to a complete 0.5.0 trip without losing question versions", () => {
  const t = storage.fresh();
  const entries = { ...t.entries };
  for (const id of ["bt-07","bt-08","bt-09","td-10","td-11","td-12"]) delete entries[id];
  expect(Object.keys(entries)).toHaveLength(97);
  Object.assign(entries["bt-03"], {
    questionVersion: 2, choices: { p1: 1 }, notes: { p1: "Sân" },
    stampedBy: "p1", playerStatus: { p1: "passed", p2: "pending" },
  });
  const legacy = { ...t, contentVersion: "0.5.0", entries };
  const upgraded = storage.restore(legacy);
  expect(upgraded.entries["bt-03"]).toEqual(entries["bt-03"]);
  for (const id of ["bt-07","bt-08","bt-09","td-10","td-11","td-12"])
    expect(upgraded.entries[id]).toEqual(t.entries[id]);
  delete entries["bt-06"];
  expect(() => storage.restore(legacy)).toThrow();
});

it("adds three Tự Đức stops to a complete 0.6.0 trip without losing progress", () => {
  const t = storage.fresh();
  const entries = { ...t.entries };
  for (const id of ["td-10","td-11","td-12"]) delete entries[id];
  expect(Object.keys(entries)).toHaveLength(100);
  Object.assign(entries["td-05"], {
    questionVersion: 2, choices: { p1: 2 }, notes: { p1: "Nhà hát" },
    stampedBy: "p1", playerStatus: { p1: "passed", p2: "pending" },
  });
  const legacy = { ...t, contentVersion: "0.6.0", entries };
  const upgraded = storage.restore(legacy);
  expect(upgraded.contentVersion).toBe("0.7.0");
  expect(upgraded.entries["td-05"]).toEqual(entries["td-05"]);
  for (const id of ["td-10","td-11","td-12"])
    expect(upgraded.entries[id]).toEqual(t.entries[id]);
  delete entries["td-09"];
  expect(() => storage.restore(legacy)).toThrow();
});

it("requests the paired session even when the local trial cannot be read", async () => {
  document.cookie = "soan-online=1; path=/";
  const request = vi.fn(() => new Promise<Response>(() => {}));
  vi.stubGlobal("fetch", request);
  vi.stubGlobal("localStorage", { getItem: () => null });
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  const save = vi.spyOn(storage, "save").mockClear();
  vi.spyOn(storage, "load").mockRejectedValueOnce(Error("Thiếu tiến độ"));
  const view = render(<App />);
  try {
    await vi.waitFor(() => expect(request).toHaveBeenCalled());
    expect(JSON.stringify(request.mock.calls)).toContain("session");
    expect(view.queryByText("Chưa thể lưu hoặc mở sổ")).toBeNull();
    expect(save).not.toHaveBeenCalled();
  } finally {
    view.unmount();
    document.cookie = "soan-online=; Max-Age=0; path=/";
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  }
});

it("shows architecture side-quest panel on Đại Nội board, updates counts, and excludes ar-07/ar-08", async () => {
  cleanup();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  const t = storage.fresh();
  t.screen = "board";
  t.section = "history";
  t.site = "dai-noi";
  t.mode = "route";
  t.open = null;
  await storage.save(t);
  const view = render(<App />);
  try {
    const toggle = await screen.findByText(/Kiến trúc tại đây/);
    expect(toggle.closest("button")?.textContent).toContain("9/9");
    fireEvent.click(toggle.closest("button")!);
    const panel = view.container.querySelector("[data-site-arch-panel]")!;
    for (const id of ["ar-01", "ar-02", "ar-03", "ar-04", "ar-05", "ar-06", "ar-09", "ar-10", "ar-12"]) {
      expect(panel.querySelector(`[data-open-item="${id}"]`)).not.toBeNull();
    }
    expect(panel.querySelector('[data-open-item="ar-07"]')).toBeNull();
    expect(panel.querySelector('[data-open-item="ar-08"]')).toBeNull();
    // Open ar-02 directly from the site panel, answer correctly, close back to Đại Nội
    const ar02 = storage.boards.find((b) => b.id === "architecture")!.items.find((i) => i.id === "ar-02")!;
    fireEvent.click(panel.querySelector('[data-open-item="ar-02"]')!);
    await screen.findByText(ar02.challenge.question);
    fireEvent.click(view.container.querySelector(`[data-pick-option="${ar02.challenge.answerIndex}"]`)!);
    fireEvent.click(view.container.querySelector('[data-action="submit-answer"]')!);
    await screen.findByText("Giải mã câu chuyện");
    fireEvent.click(view.container.querySelector("#btnCloseSheet")!);
    await vi.waitFor(() => {
      expect(view.container.querySelector("[data-toggle-arch-panel]")?.textContent).toContain("8/9");
    });
    await vi.waitFor(async () => {
      const saved = await storage.load();
      expect(saved.site).toBe("dai-noi");
      expect(saved.entries["ar-02"].stampedBy).toBe("p1");
    });
  } finally {
    view.unmount();
  }
});

it("cross-links multi-site architecture items, prevents spoilers, and returns to the source station", async () => {
  cleanup();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  const archBoard = storage.boards.find((b) => b.id === "architecture")!;
  const ar02 = archBoard.items.find((i) => i.id === "ar-02")!;
  const ar05 = archBoard.items.find((i) => i.id === "ar-05")!;

  const t = storage.fresh();
  t.screen = "board";
  t.section = "history";
  t.site = "dai-noi";
  t.open = "dn-02";
  await storage.save(t);
  const view = render(<App />);
  try {
    // Anti-spoiler on dn-02: ar-02 is linked, but its subtitle/answerKey/decode must NOT leak
    await vi.waitFor(() => {
      expect(view.container.querySelector('[data-station-arch-links] [data-open-item="ar-02"]')).not.toBeNull();
    });
    expect(view.container.innerHTML).not.toContain(ar02.subtitle);
    expect(view.container.innerHTML).not.toContain(ar02.answerKey[0][1]);
    expect(view.container.innerHTML).not.toContain(ar02.decode);

    // Jump from dn-02 to ar-02, seal it, and return directly to Ngọ Môn
    fireEvent.click(view.container.querySelector('[data-station-arch-links] [data-open-item="ar-02"]')!);
    await screen.findByText(ar02.challenge.question);
    fireEvent.click(view.container.querySelector(`[data-pick-option="${ar02.challenge.answerIndex}"]`)!);
    fireEvent.click(view.container.querySelector('[data-action="submit-answer"]')!);
    await screen.findByText("Giải mã câu chuyện");
    const backBtns = await screen.findAllByText(/← Quay lại Ngọ Môn/);
    fireEvent.click(backBtns[0]);
    await vi.waitFor(() => {
      expect(view.container.querySelector('[data-station-arch-links] [data-open-item="ar-02"]')?.textContent).toContain("Đã đóng ấn");
    });

    // Multi-site check for ar-05 (Khảm sành): dn-16 -> seal -> kd-07 reflects Đã đóng ấn
    await vi.waitFor(async () => {
      expect((await storage.load()).entries["ar-02"].stampedBy).toBe("p1");
    });
    const t2 = await storage.load();
    t2.open = "dn-16";
    await storage.save(t2);
    view.unmount();
    const view2 = render(<App />);
    try {
      await vi.waitFor(() => {
        expect(view2.container.querySelector('[data-station-arch-links] [data-open-item="ar-05"]')).not.toBeNull();
      });
      fireEvent.click(view2.container.querySelector('[data-station-arch-links] [data-open-item="ar-05"]')!);
      await screen.findByText(ar05.challenge.question);
      fireEvent.click(view2.container.querySelector(`[data-pick-option="${ar05.challenge.answerIndex}"]`)!);
      fireEvent.click(view2.container.querySelector('[data-action="submit-answer"]')!);
      await screen.findByText("Giải mã câu chuyện");
      await vi.waitFor(async () => {
        expect((await storage.load()).entries["ar-05"].stampedBy).toBe("p1");
      });
      const t3 = await storage.load();
      t3.site = "khai-dinh";
      t3.open = "kd-07";
      await storage.save(t3);
      view2.unmount();
      const view3 = render(<App />);
      try {
        await vi.waitFor(() => {
          expect(view3.container.querySelector('[data-station-arch-links] [data-open-item="ar-05"]')?.textContent).toContain("Đã đóng ấn");
        });
      } finally {
        view3.unmount();
      }
    } finally {
      view2.unmount();
    }
  } finally {
    view.unmount();
  }
});
