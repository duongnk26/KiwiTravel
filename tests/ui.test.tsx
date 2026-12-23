// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import * as storage from "../app/src/storage";
import { App } from "../app/src/main";
it("protects pending DOM and retries a failed write", async () => {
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
  const reveal = await screen.findByRole("button", { name: /Mở đáp án/ });
  const item = storage.board.items[0];
  expect(document.body.innerHTML).not.toContain(item.answerKey[0][1]);
  expect(document.body.innerHTML).not.toContain(item.decode);
  vi.spyOn(storage, "save").mockRejectedValueOnce(Error("quota"));
  fireEvent.click(reveal);
  fireEvent.click(await screen.findByText("Thử lại"));
  await screen.findByText("Đáp án chuẩn tại hiện trường");
  expect(document.body.innerHTML).not.toContain(item.decode);
  fireEvent.click(screen.getByText(/Đúng rồi/));
  await screen.findByText("Giải mã câu chuyện");
  expect((await storage.load()).entries["mm-01"].stampedBy).toBe("p1");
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
  expect(Object.keys(upgraded.entries)).toHaveLength(79);
  expect(upgraded.entries["dn-01"].stampedBy).toBeNull();
  expect(() => storage.restore({ ...legacy, entries: {} })).toThrow();
});
