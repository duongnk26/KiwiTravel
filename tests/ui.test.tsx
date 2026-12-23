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
  const reveal = await screen.findByText(/Mở đáp án/);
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
