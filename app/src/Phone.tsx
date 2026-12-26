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
  useEffect,
  useRef,
  type MouseEvent,
  type FormEvent,
} from "react";
import { applyAnswer, other, type PlayerId } from "../../shared/game";
import { useTrip } from "./session";
import { boards, canSwitch, fresh, type Trip } from "./storage";
import { renderPages } from "./views.js";

const stationAnswer = new Map(
  boards.flatMap((b) =>
    b.items.map((i) => [i.id, i.challenge.answerIndex] as const),
  ),
);

const stripInputValue = (html: string, id: string) =>
  html.replace(
    new RegExp(`(<input\\b[^>]*\\bid="${id}"[^>]*?)\\svalue="[^"]*"`),
    "$1",
  );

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
      el?.tagName === "INPUT" &&
      el.id &&
      el.parentElement?.closest("#" + a.id) != null
    ) {
      if (el.id === "sheetObsInput")
        return (
          stripInputValue(a.html, el.id) === stripInputValue(b.html, el.id)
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
    canSwitch: canSwitch && !online,
    online,
  });
  useEffect(() => {
    if (readOnly)
      document
        .querySelectorAll<HTMLInputElement | HTMLButtonElement>(
          "#sheetContent input:not([type=range]),#sheetContent [data-action],#sheetContent [data-pick-option],#sheetContent [data-rate-slot],#btnEditNote",
        )
        .forEach((el) => (el.disabled = true));
  });
  function navigate(patch: Partial<Trip>) {
    drop(false);
    pickOption(null);
    editNote(false);
    show("");
    update(patch);
  }
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => toast(""), 2400);
      return () => clearTimeout(timer);
    }
  }, [message]);
  useEffect(() => {
    document.getElementById("phoneBody")!.scrollTop = 0;
  }, [t.screen, t.site, t.mode, t.section]);
  useEffect(() => {
    if (open) {
      const sheet = document.getElementById("sheetContent")!;
      sheet.scrollTop = 0;
      panel.current?.focus({ preventScroll: true });
    }
    pickOption(null);
  }, [open, diploma, active]);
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
    if (d.zoom !== undefined) {
      const zoomed = el.closest(".walk")!.classList.toggle("zoomed");
      el.textContent = zoomed ? "Toàn cảnh" : "Phóng to";
      el.setAttribute("aria-pressed", String(zoomed));
      return;
    }
    if (d.editSlot) return edit(d.editSlot as PlayerId);
    if (d.pickChar) return profile({ char: d.pickChar });
    if (d.openItem) return navigate({ open: d.openItem });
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
          (document.getElementById("sheetObsInput") as HTMLInputElement).value,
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
          {readOnly ? "Bản sao · Chỉ xem" : "Sổ Ấn Huế"}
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
        {t.screen === "home" && !readOnly && (
          <AudioPack key={t.tripId} trip={t.tripId} />
        )}
        {!online && t.screen === "setup" && <AudioPack />}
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
          <Panel
            id="phoneBody"
            className="relative z-10 phone-scroll flex-1 overflow-y-auto px-3 pt-3 pb-5 min-h-0"
            html={pages.body}
          />
        )}
        {!articles.some((a) => a.recording) && (
          <StationPlayer station={open} slot={audioSlot} />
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
