import { useEffect, useState } from "react";
import type { Journal } from "./offline";

export function Readiness({
  journal,
  content,
}: {
  journal?: Journal;
  content: string;
}) {
  const [build, set] = useState("");
  useEffect(() => {
    let channel: MessageChannel | undefined;
    let stopped = false;
    const worker = navigator.serviceWorker;
    async function check() {
      set("");
      const registration = await worker?.getRegistration();
      if (stopped || !worker?.controller || registration?.waiting) return;
      const script = document.querySelector<HTMLScriptElement>(
        'script[type="module"][src]',
      );
      if (!script) return;
      channel?.port1.close();
      channel = new MessageChannel();
      channel.port1.onmessage = ({ data }) => {
        if (
          data.complete &&
          data.scripts.includes(new URL(script.src).pathname)
        )
          set(data.build);
      };
      worker.controller.postMessage("check-offline", [channel.port2]);
    }
    void check();
    worker?.addEventListener("controllerchange", check);
    return () => {
      stopped = true;
      channel?.port1.close();
      worker?.removeEventListener("controllerchange", check);
    };
  }, []);
  const ready =
    build &&
    journal?.base.status === "active" &&
    !journal.pending.length &&
    !journal.conflicts.length;
  return (
    <p role="status">
      {ready
        ? "Sẵn sàng ngoại tuyến"
        : build
          ? "Đã lưu ứng dụng ngoại tuyến"
          : "Chưa xác nhận bộ nhớ ngoại tuyến. Kết nối mạng, đóng mọi tab rồi mở lại."}
      <br />
      Nội dung {content}
      {build && " · Bản " + build}
      {journal && (
        <>
          {" "}
          · Tiến độ {journal.base.revision}
          <br />
          So sánh ba thông số trên hai máy trước khi đi.
        </>
      )}
    </p>
  );
}
