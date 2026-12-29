export const HOME_HERO_SVG: string;
import type { Trip } from "./storage";
import type { PlayerId } from "../../shared/game";
export function renderPages(state: {
  screen: Trip["screen"];
  activeSiteId: string;
  activeSection: string;
  historyViewMode: string;
  players: Record<PlayerId, { name: string; charId: string }>;
  activePlayer: PlayerId;
  editingSlot: PlayerId;
  openItemId: string | null;
  entries: Trip["entries"];
  dropdownOpen: boolean;
  cuisineFilter: string;
  selectedOption: number | null;
  editingNoteId: string | null;
  draftObs: Record<string, string>;
  photoCount: number;
  waiting: number;
  online: boolean;
  canSwitch: boolean;
}): {
  body: string;
  stationTitle: string;
  nav: string;
  sheetHeader: string;
  sheet: string;
};
