import { useLayoutEffect, useRef } from "react";
import { computeBingo } from "../../shared/game";
import { boards, type Trip } from "./storage";
function play(node: Element | null, name: string) {
  if (!node || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
    return;
  node.classList.add(name);
  node.addEventListener("animationend", () => node.classList.remove(name), {
    once: true,
  });
}
export function useTripMotion(
  t: Trip,
  confirmed: Trip["entries"] | undefined,
  disabled: boolean,
) {
  const prior = useRef({ t, confirmed });
  const waiting = useRef(new Set<string>());
  useLayoutEffect(() => {
    const old = prior.current;
    prior.current = { t, confirmed };
    const { open, entries, active } = t;
    if (
      disabled ||
      old.t.tripId !== t.tripId ||
      old.t.active !== active ||
      t.screen !== "board" ||
      old.t.screen !== t.screen ||
      old.t.site !== t.site ||
      old.t.section !== t.section ||
      old.t.mode !== t.mode
    )
      waiting.current.clear();
    if (
      disabled ||
      old.t.tripId !== t.tripId ||
      old.t.active !== active ||
      Boolean(old.confirmed) !== Boolean(confirmed)
    )
      return;
    if (open && old.t.open === open) {
      const before = old.t.entries[open],
        after = entries[open];
      if (!before.stampedBy && after.stampedBy) {
        play(
          document.querySelector("#sheetContent .seal-ink"),
          "seal-press-anim",
        );
        if (Object.values(after.playerStatus).includes("failed"))
          play(document.querySelector("#sheetContent section"), "win-flash");
      }
      if (
        before.playerStatus[active] === "pending" &&
        after.playerStatus[active] === "failed"
      )
        play(document.querySelector("#sheetContent section"), "miss-shake");
    }
    if (
      t.screen !== "board" ||
      (t.section === "history" && t.mode !== "bingo") ||
      old.t.screen !== "board" ||
      old.t.mode !== t.mode ||
      old.t.site !== t.site ||
      old.t.section !== t.section
    )
      return;
    const b = boards.find(
      (x) => x.id === (t.section === "history" ? t.site : t.section),
    )!;
    const prev = old.confirmed ?? old.t.entries,
      next = confirmed ?? entries;
    if (!open && !old.t.open)
      for (const { id } of b.items)
        if (!old.t.entries[id].stampedBy && entries[id].stampedBy)
          play(
            document.querySelector(
              '.bingo-cell[data-open-item="' + id + '"] .seal-ink',
            ),
            "seal-press-anim",
          );
    const wins = computeBingo(b, next).won;
    for (const l of wins)
      if (l.ids.some((id) => !prev[id].stampedBy)) waiting.current.add(l.label);
    if (open) return;
    const cells = new Set<string>();
    for (const l of wins)
      if (waiting.current.has(l.label)) {
        l.ids.forEach((id) => cells.add(id));
        document
          .querySelectorAll(".bingo-row-badge,[data-bingo-banner]")
          .forEach((el) => {
            if (
              el.textContent?.toLowerCase().includes(l.label.toLowerCase()) &&
              !el.classList.contains("new-line")
            )
              play(el, "new-line");
          });
      }
    waiting.current.clear();
    for (const id of cells)
      play(
        document.querySelector('.bingo-cell[data-open-item="' + id + '"]'),
        "win-flash",
      );
  }, [t, confirmed, disabled]);
}
