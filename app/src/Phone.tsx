import { useTripMotion } from "./useTripMotion";
import { diplomas } from "../../shared/seals";
import { Certificate, SealsView, Celebration } from "./SealsView";
import { useMemo } from "react";
import { CodexView } from "./CodexView";
import { StationPlayer } from "./StationPlayer";
import { Narration } from "./Narration";
import { AudioPack } from "./AudioPack";
import { articles } from "./narrations";
import { Photos, usePhotos } from "./Photos";
import { VisionLens } from "./VisionLens";
import type { VisionSiteId } from "../../shared/vision";
import { RecapView } from "./RecapView";
import type { AlbumLaunch } from "./Photos";
import {
  memo,
  useState,
  useLayoutEffect,
  useEffect,
  useRef,
  type MouseEvent,
  type FormEvent,
} from "react";
import { applyAnswer, other, resolved, type PlayerId } from "../../shared/game";
import { useTrip } from "./session";
import { boards, canSwitch, fresh, type Trip } from "./storage";
import { renderPages } from "./views.js";

const stationAnswer = new Map(
  boards.flatMap((b) =>
    b.items.map((i) => [i.id, i.challenge.answerIndex] as const),
  ),
);

const stripNote = (html: string) =>
  html.replace(/(<textarea[^>]*id="sheetObsInput"[^>]*>)[\s\S]*?<\/textarea>/, "$1</textarea>");

// Do not replace the focused input while its draft is persisted.
const Panel = memo(
  function Panel({
    id,
    html,
    className,
  }: {
    id: string;
    html: string;
    className: string;
  }) {
    return (
      <div
        id={id}
        className={className}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  },
  (a, b) => {
    if (a.html === b.html) return true;
    const el = document.activeElement;
    if (
      (el?.tagName === "INPUT" || el?.tagName === "TEXTAREA") &&
      el.id &&
      el.parentElement?.closest("#" + a.id) != null
    ) {
      if (el.id === "sheetObsInput")
        return (
          stripNote(a.html) === stripNote(b.html)
        );
      return b.html.includes('id="' + el.id + '"');
    }
    return false;
  },
);

export function Phone({
  confirmedEntries,
  blocked = false,
  online = false,
  readOnly = false,
  manage,
  send,
}: {
  confirmedEntries?: Trip["entries"];
  blocked?: boolean;
  online?: boolean;
  readOnly?: boolean;
  manage: () => void;
  send?: (station: string, action: string, value?: number | string) => void;
}) {
  const { t, update } = useTrip();
  const { profiles, active, open, entries } = t;
  const [audioSlot, setAudioSlot] = useState<HTMLDivElement | null>(null);
  const identity = t.tripId + ":" + active;
  const album = usePhotos(online && !readOnly);
  const [photos, setPhotos] = useState<AlbumLaunch | null>(null);
  const [visionOpen, setVisionOpen] = useState(false);
  const [slot, edit] = useState(active);
  const [dropdown, drop] = useState(false);
  const [archPanelOpen, setArchPanelOpen] = useState(false);
  const [returnToItemId, setReturnToItemId] = useState<string | null>(null);
  const [filter, filterBy] = useState("all");
  const [diploma, show] = useState("");
  useTripMotion(t, confirmedEntries, readOnly);
  const [celebrate, setCelebrate] = useState(false);
  const [editing, editNote] = useState(false);
  const [picked, pickOption] = useState<number | null>(null);
  const [message, toast] = useState("");
  const awards = useMemo(() => diplomas(entries), [entries]);
  const ids = useMemo(
    () =>
      (confirmedEntries ? diplomas(confirmedEntries) : awards)
        .filter((a) => a.unlocked)
        .map((a) => a.id),
    [confirmedEntries, awards],
  );
  const selected = awards.find((a) => a.id === diploma);
  const panel = useRef<HTMLDivElement>(null);
  const entry = open ? entries[open] : null;
  // Two existing recordings cover the next question as well.
  const knownEntries = confirmedEntries ?? entries;
  const audioQuestion = open === "ad-04" ? "ad-05" : open === "bt-03" ? "bt-08" : open;
  const warnBeforeListening =
    !!(
      audioQuestion &&
      [
        "dn-03", "dn-10", "kd-05", "ad-02", "ad-05",
        "dn-01", "dn-04", "dn-05", "dn-07", "dn-08", "dn-09",
        "mm-01", "mm-04", "mm-05", "mm-07", "mm-09",
        "td-02", "td-03", "td-05", "td-06", "td-10", "td-11", "td-12",
        "kd-02", "kd-03", "kd-06", "kd-08",
        "ad-01", "ad-06", "qh-01", "qh-06", "bt-04",
        "ar-01", "ar-08", "ar-11", "cu-01", "cu-03", "cu-05",
        "cu-06", "cu-09", "cu-10", "ls-04",
        "dn-02", "dn-11", "dn-12", "dn-13", "dn-14", "dn-16",
        "mm-03", "td-01", "td-04", "td-07", "td-09", "kd-01",
        "kd-04", "kd-07", "kd-09", "tm-01", "tm-02", "tm-06",
        "ad-03", "qh-02", "qh-03", "bt-01", "bt-02", "bt-05",
        "bt-06", "bt-08", "ar-02", "ar-04", "ar-06", "ar-07", "ar-09",
        "ar-10", "ar-12", "cu-07", "cu-08", "cu-11", "cu-12",
        "ls-02", "ls-05", "ls-06",
      ].includes(audioQuestion) &&
      open !== "ad-05" &&
      !resolved(knownEntries[audioQuestion])
    );
  const player = (p: PlayerId) => ({
    name: profiles[p].name,
    charId: profiles[p].char,
  });
  const pages = renderPages({
    photoCount: album.pins.length,
    waiting: album.pending.length,
    screen: t.screen,
    activeSiteId: t.site,
    activeSection: t.section,
    historyViewMode: t.mode,
    players: { p1: player("p1"), p2: player("p2") },
    activePlayer: active,
    editingSlot: slot,
    openItemId: open,

    entries,
    dropdownOpen: dropdown,
    cuisineFilter: filter,
    selectedOption: picked,
    editingNoteId: editing ? open : null,
    draftObs: {},
    archPanelOpen,
    returnToItemId,
    canSwitch: canSwitch && !online,
    online,
  });
  useEffect(() => {
    if (readOnly)
      document
        .querySelectorAll<HTMLInputElement | HTMLButtonElement>(
          "#sheetContent textarea,#sheetContent input:not([type=range]),#sheetContent [data-action],#sheetContent [data-pick-option],#sheetContent [data-rate-slot],#btnEditNote",
        )
        .forEach((el) => (el.disabled = true));
  });
  function navigate(patch: Partial<Trip>) {
    drop(false);
    pickOption(null);
    editNote(false);
    show("");
    if (
      patch.open === null ||
      patch.screen !== undefined ||
      patch.site !== undefined ||
      patch.section !== undefined
    )
      setReturnToItemId(null);
    if (
      patch.screen !== undefined ||
      patch.site !== undefined ||
      patch.section !== undefined
    )
      setArchPanelOpen(false);
    update(patch);
  }
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => toast(""), 2400);
      return () => clearTimeout(timer);
    }
  }, [message]);
  function focusMuseum(map: HTMLElement) {
    const stop = map.querySelector<HTMLElement>('[aria-current="step"]');
    if (t.site === "tu-duc") {
      map.scrollLeft = stop
        ? Math.max(0, stop.offsetLeft + stop.offsetWidth / 2 - map.clientWidth / 2)
        : 0;
      return;
    }
    map.scrollLeft = stop && ["bt-06", "bt-09"].includes(stop.dataset.openItem ?? "")
      ? stop.offsetLeft + stop.offsetWidth / 2 - map.clientWidth / 2 : 0;
  }
  useLayoutEffect(() => {
    if ((t.site !== "bao-tang-co-vat" && t.site !== "tu-duc") || open) return;
    const map = document.querySelector<HTMLElement>("#phoneBody .walk-scroll");
    if (map) focusMuseum(map);
  }, [t.site, pages.body, open]);
  useLayoutEffect(() => {
    const body = document.getElementById("phoneBody")!;
    body.scrollTop = 0;
    const header = body.querySelector("[data-board-header]");
    const next = body.querySelector("[data-route-next]");
    const map = body.querySelector<HTMLElement>(".walk-scroll");
    const step = map?.querySelector('.route-stop[aria-current="step"]');
    if (!step || !map || !header || !next) return;
    // Keep the action clear of the sticky header. On short screens only
    // the remaining distance needs to scroll inside the map.
    const room = next.getBoundingClientRect().top - header.getBoundingClientRect().bottom - 6;
    const edge = body.getBoundingClientRect().bottom - 12;
    // Map labels can extend below the 44px tap target.
    const label = step.querySelector("span");
    const stepBottom = () => Math.max(
      step.getBoundingClientRect().bottom,
      label?.getBoundingClientRect().bottom ?? 0,
    );
    body.scrollTop = Math.max(0, Math.min(room, stepBottom() - edge));
    const overflow = stepBottom() - edge;
    if (overflow > 0) {
      map.style.maxHeight = Math.max(180, edge - map.getBoundingClientRect().top) + "px";
      map.scrollTop = Math.ceil(overflow) + 4;
    }
  }, [t.screen, t.site, t.mode, t.section]);
  useEffect(() => {
    if (open) {
      const sheet = document.getElementById("sheetContent")!;
      sheet.scrollTop = 0;
      panel.current?.focus({ preventScroll: true });
    }
    pickOption(null);
  }, [open, diploma, active]);
  const turn = entry?.playerStatus[active];
  const previousTurn = useRef({ open, active, turn });
  useEffect(() => {
    const prev = previousTurn.current;
    previousTurn.current = { open, active, turn };
    if (open && !diploma && prev.open === open && prev.active === active &&
        prev.turn === "pending" && turn && turn !== "pending") {
      const verdict = document.getElementById("stationVerdict");
      verdict?.focus({ preventScroll: true });
      verdict?.scrollIntoView?.({ block: "start" });
    }
  }, [open, active, turn, diploma]);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (photos || e.key !== "Escape") return;
      if (diploma) show("");
      else if (open) navigate({ open: null });
      else drop(false);
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  });
  function profile(patch: Partial<Trip["profiles"]["p1"]>, draft = false) {
    update(
      { profiles: { ...profiles, [slot]: { ...profiles[slot], ...patch } } },
      draft,
    );
  }
  function note(value: string, draft = false) {
    if (open && send) return send(open, "save_note", value);
    if (open && entry)
      update(
        {
          entries: {
            ...entries,
            [open]: { ...entry, notes: { ...entry.notes, [active]: value } },
          },
        },
        draft,
      );
  }
  function input(ev: FormEvent) {
    const el = ev.target as HTMLInputElement;
    if (el.id === "charNameInput") profile({ name: el.value }, true);
    if (el.id === "sheetObsInput" && !editing) note(el.value, true);
  }
  function click(ev: MouseEvent) {
    const el = (ev.target as Element).closest<HTMLElement>(
      "button,#sheetBackdrop,#diplomaBackdrop",
    );
    if (!el) return;
    const d = el.dataset;
    if (d.overview !== undefined) {
      const map = el.nextElementSibling as HTMLElement;
      const full = map.classList.toggle("overview");
      el.setAttribute("aria-pressed", String(full));
      el.title = full ? "Xem chi tiết" : "Xem toàn cảnh";
      el.setAttribute("aria-label", el.title);
      map.style.maxHeight = "";
      map.scrollTop = 0;
      if (!full) focusMuseum(map);
      const body = document.getElementById("phoneBody")!;
      const header = body.querySelector("[data-board-header]")!;
      body.scrollTop += map.getBoundingClientRect().top - header.getBoundingClientRect().bottom - 6;
      return;
    }
    if (d.editSlot) return edit(d.editSlot as PlayerId);
    if (d.pickChar) return profile({ char: d.pickChar });
    if (d.toggleArchPanel !== undefined)
      return setArchPanelOpen((v) => !v);
    if (d.closeStation !== undefined) return navigate({ open: null });
    if (d.openArchFrom && d.openItem) {
      setReturnToItemId(d.openArchFrom);
      return navigate({ open: d.openItem });
    }
    if (d.openItem) {
      if (d.openItem === returnToItemId) setReturnToItemId(null);
      return navigate({ open: d.openItem });
    }
    if (d.openDiploma) {
      setCelebrate(false);
      return show(d.openDiploma);
    }
    if (d.phoneNav) return navigate({ screen: d.phoneNav as Trip["screen"] });
    if (d.jumpSite || d.selectSite)
      return navigate({
        site: d.jumpSite || d.selectSite,
        mode: d.jumpSite ? "route" : t.mode,
        section: "history",
        screen: "board",
      });
    if (d.openSection)
      return navigate({
        section: d.openSection as Trip["section"],
        mode: d.openSection === "history" ? "route" : t.mode,
        screen: "board",
      });
    if (d.historyMode) return navigate({ mode: d.historyMode as Trip["mode"] });
    if (d.cuisineFilter) return filterBy(d.cuisineFilter);
    switch (el.id) {
      case "btnResetTrial":
        if (
          confirm(
            "Xóa toàn bộ tiến độ chuyến thử của cả hai người trên máy này?",
          )
        )
          update(fresh());
        return;
      case "btnPhonePersona":
        if (online || t.screen === "setup") return manage();
        edit(active);
        return navigate({ screen: "setup" });
      case "btnEnterHome":
        return navigate({
          screen: "home",
          active: canSwitch ? slot : "p1",
          profiles: {
            p1: { ...profiles.p1, name: profiles.p1.name.trim() || "Người 1" },
            p2: { ...profiles.p2, name: profiles.p2.name.trim() || "Người 2" },
          },
        });
      case "btnBackToHome":
        return navigate({ screen: "home" });
      case "btnSiteDropdown":
        return drop(!dropdown);
      case "btnCloseDiploma":
      case "diplomaBackdrop":
        return show("");
      case "btnCloseSheet":
      case "sheetBackdrop":
        return navigate({ open: null });
      case "btnEditNote":
        return editNote(true);
      case "btnCancelEditNote":
        return editNote(false);
      case "btnSaveEditedNote":
        note(
          (document.getElementById("sheetObsInput") as HTMLTextAreaElement).value,
        );
        return editNote(false);
      case "btnTogglePhoto":
      case "btnAlbum":
        if (readOnly || !online)
          return toast("Ảnh dành cho chuyến chơi hai máy.");
        if (
          open &&
          !entry?.stampedBy &&
          entry?.playerStatus[active] !== "failed"
        )
          return toast("Hoàn thành lượt trước khi mở ảnh.");
        return setPhotos({ day: "all", journal: false });
    }
    if (!open || !entry) return;
    if (d.pickOption !== undefined) {
      if (document.activeElement?.id === "sheetObsInput")
        (document.activeElement as HTMLElement).blur();
      return pickOption(Number(d.pickOption));
    }
    if (send && d.rateSlot && d.rateStar)
      return d.rateSlot === active
        ? send(open, "rate_food", Number(d.rateStar))
        : undefined;
    if (d.rateSlot && d.rateStar)
      return update({
        entries: {
          ...entries,
          [open]: {
            ...entry,
            ratings: { ...entry.ratings, [d.rateSlot]: Number(d.rateStar) },
          },
        },
      });
    switch (d.action) {
      case "switch-to-other":
        if (canSwitch) navigate({ active: other(active) });
        return;
      case "reset-tile":
        if (online) return;
        if (confirm("Đặt lại lượt của cả hai người tại trạm này?"))
          navigate({ entries: { ...entries, [open]: fresh().entries[open] } });
        return;
      case "submit-answer": {
        if (picked === null) return;
        if (document.activeElement?.id === "sheetObsInput")
          (document.activeElement as HTMLElement).blur();
        if (send) {
          send(open, "answer", picked);
          return pickOption(null);
        }
        const correct = stationAnswer.get(open);
        if (correct === undefined) return;
        const changed = applyAnswer(entry, active, picked, correct);
        navigate({ entries: { ...entries, [open]: { ...entry, ...changed } } });
      }
    }
  }
  return (
    <div
      id="phoneViewport"
      data-online={online}
      className="goshuin-phone w-full flex flex-col"
      onClick={click}
      onInput={input}
    >
      {photos && (
        <Photos
          album={album}
          station={open}
          launch={photos}
          close={() => setPhotos(null)}
          openStation={(id) => {
            setPhotos(null);
            navigate({ open: id });
          }}
        />
      )}
      <div
        className="header-men-lam relative z-10 shrink-0 flex items-center justify-between px-3.5 pt-2.5 pb-2"
        style={{ borderBottom: "2px solid var(--vien)" }}
        inert={!!open || !!diploma}
      >
        <span className="hue-kicker text-xs">
          {readOnly ? "Bản sao · Chỉ xem" : "Sổ Ấn Kinh Kỳ"}
        </span>
        <div className="flex items-center gap-2">
          {online && !readOnly && t.screen !== "setup" && !open && (
            <button
              id="btnVisionLens"
              type="button"
              onClick={() => setVisionOpen(true)}
              className="text-xs font-bold px-2.5 py-1 rounded-[6px] cursor-pointer"
              style={{
                background: "var(--lam-nhat)",
                color: "var(--lam)",
                border: "2px solid var(--lam)",
              }}
            >
              Soi ảnh
            </button>
          )}
          <button
            id="btnPhonePersona"
            className="flex items-center gap-1.5 text-xs font-bold cursor-pointer hover:underline"
            style={{ color: "var(--lam)" }}
          >
            {t.screen === "setup" ? (
              "Chơi hai máy"
            ) : (
              <>
                <span id="phoneTopLabel">{profiles[active].name}</span>
                <span aria-hidden="true" style={{ color: "var(--muc-phu)" }}>
                  ·
                </span>
                {readOnly ? "Đóng" : "Đổi"}
              </>
            )}
          </button>
        </div>
      </div>
      <div className="contents" inert={!!open || !!diploma}>
        {t.screen === "seals" ||
        t.screen === "codex" ||
        t.screen === "recap" ? (
          <div
            id="phoneBody"
            className="relative z-10 phone-scroll flex-1 overflow-y-auto px-3 pt-3 pb-5 min-h-0"
          >
            {t.screen === "seals" ? (
              <SealsView
                t={t}
                awards={awards}
                confirmed={ids}
                go={(site) =>
                  navigate({
                    site,
                    section: "history",
                    mode: "bingo",
                    screen: "board",
                  })
                }
              />
            ) : t.screen === "recap" ? (
              <RecapView
                key={identity}
                trip={t}
                album={online && !readOnly ? album : undefined}
                launch={setPhotos}
                navigate={navigate}
                toast={toast}
                photosOpen={!!photos}
              />
            ) : (
              <CodexView
                key={identity}
                trip={t}
                onOpenStation={(open) => navigate({ open })}
                onOpenSite={(site) =>
                  navigate({
                    site,
                    section: "history",
                    mode: "route",
                    screen: "board",
                  })
                }
                onExplore={() => navigate({ screen: "home" })}
              />
            )}
          </div>
        ) : (
          <div
            id="phoneBody"
            className="relative z-10 phone-scroll flex-1 overflow-y-auto px-3 pt-3 pb-5 min-h-0"
          >
            <Panel id="phonePage" className="contents" html={pages.body} />
            {t.screen === "home" && !readOnly && (
              <AudioPack key={t.tripId} compact />
            )}
          </div>
        )}
        {!articles.some((a) => a.recording) && (
          <StationPlayer
            station={open}
            slot={audioSlot}
          />
        )}
        {pages.nav && (
          <nav
            id="phoneBottomNav"
            className="relative z-10 shrink-0 grid grid-cols-4"
            style={{
              background: "var(--the)",
              borderTop: "2px solid var(--vien)",
            }}
            dangerouslySetInnerHTML={{ __html: pages.nav }}
          />
        )}
      </div>
      <div
        ref={panel}
        tabIndex={-1}
        role={open || diploma ? "dialog" : undefined}
        aria-modal={open || diploma ? true : undefined}
        className="contents"
      >
        <div
          id="detailSheet"
          className={
            "overlay-wrap absolute inset-0 z-40 flex flex-col justify-end " +
            (open ? "" : "overlay-hidden")
          }
        >
          <div
            id="sheetBackdrop"
            className="absolute inset-0"
            style={{ background: "rgba(20,40,58,0.58)" }}
          />
          <div
            className="sheet-panel relative max-h-[91%] flex flex-col rounded-t-[6px]"
            style={{
              background: "var(--the)",
              borderTop: "3px solid var(--lam)",
            }}
          >
            {open && (
              <div className="flex shrink-0 items-center justify-between pl-4 pr-2 text-xs font-bold border-b-2" style={{ borderColor: "var(--vien)" }}>
                <h3 className="hue-serif text-lg font-semibold">{pages.stationTitle}</h3>
                <button type="button" id="btnCloseSheet" aria-label="Đóng thẻ" className="size-[44px] shrink-0 text-base">✕</button>
              </div>
            )}
            {open ? (
              <div
                id="sheetContent"
                className="relative z-10 phone-scroll overflow-y-auto px-4 pt-4 pb-5 space-y-4"
              >
                <Panel
                  id="stationTitle"
                  className=""
                  html={pages.sheetHeader}
                />
                {warnBeforeListening && (
                  <p className="narration">
                    {open === "ad-04"
                      ? "Bài nghe có đáp án của trạm Khung tranh đại sảnh. Bạn có thể nghe sau khi hoàn thành trạm đó."
                      : open === "bt-03"
                        ? "Bài nghe có gợi ý cho trạm Pháp lam. Bạn có thể nghe sau khi hoàn thành trạm đó."
                        : "Bài nghe có thể gợi ý đáp án. Hãy thử quan sát trước khi nghe."}
                  </p>
                )}
                {open === "ad-05" && (
                  <p className="narration">
                    Làm thử thách ngay ở tầng một. Bài nghe kể thêm về gia đình
                    hoàng gia ở tầng hai. Hãy theo biển hướng dẫn tại chỗ nếu muốn lên tầng.
                  </p>
                )}
                <div ref={setAudioSlot} className="contents" />
                <Narration
                  key={identity + ":" + open}
                  station={open}
                  identity={identity}
                />
                <Panel
                  id="stationGame"
                  className="space-y-4"
                  html={pages.sheet}
                />
              </div>
            ) : (
              <Panel
                id="sheetContent"
                className="relative z-10 phone-scroll overflow-y-auto px-4 pt-4 pb-5 space-y-4"
                html={pages.sheetHeader + pages.sheet}
              />
            )}
          </div>
        </div>
        {diploma && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
            <div
              id="diplomaBackdrop"
              className="absolute inset-0"
              style={{ background: "rgba(20,40,58,0.64)" }}
            />
            {selected && (
              <Certificate
                a={selected}
                celebrate={celebrate}
                ready={ids.includes(selected.id)}
                names={[profiles.p1.name, profiles.p2.name]}
                readOnly={readOnly}
              />
            )}
          </div>
        )}
      </div>
      {visionOpen && (
        <VisionLens
          open={visionOpen}
          siteId={
            (t.section === "history" ? t.site : t.section) as VisionSiteId
          }
          siteName={
            boards.find(
              (b) => b.id === (t.section === "history" ? t.site : t.section),
            )?.name ?? "Cố đô Huế"
          }
          onClose={() => setVisionOpen(false)}
        />
      )}
      {!readOnly && (
        <Celebration
          key={t.tripId}
          ids={ids}
          awards={awards}
          paused={
            !!(blocked || message || open || diploma || photos || visionOpen)
          }
          show={(id) => {
            setCelebrate(true);
            show(id);
          }}
        />
      )}
      {message && (
        <div
          role="status"
          className="absolute bottom-16 left-3 right-3 z-50 text-center text-xs p-3 rounded-[6px] bg-(--muc) text-white"
        >
          {message}
        </div>
      )}
    </div>
  );
}
