import { useSyncExternalStore } from "react";
import type { Game } from "../games/types";
import type { Lang } from "./i18n";

/**
 * Everything is saved in the browser (localStorage) after every change,
 * so a refresh or closing the tab never loses a game.
 */
export interface AppState {
  version: 1;
  lang: Lang;
  /** Win chime on/off. Missing = on. */
  sound?: boolean;
  games: Game[];
}

const KEY = "tsjel.v1";

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.games)) return parsed;
    }
  } catch {
    /* corrupted or unavailable storage: start fresh */
  }
  // Arabic first; English is one tap away on the home screen.
  return { version: 1, lang: "ar", games: [] };
}

let state: AppState = load();
const listeners = new Set<() => void>();

function emit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l());
}

export function getState() {
  return state;
}

export function setState(update: (s: AppState) => AppState) {
  state = update(state);
  emit();
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getState);
}

/* ---------- helpers ---------- */

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Add a new game. Unfinished games with no rounds at all are dropped at the same time:
 * they are games someone opened and left, and they only clutter the home screen.
 */
export function addGame(game: Game) {
  setState((s) => ({ ...s, games: [game, ...s.games.filter((g) => g.finishedAt || g.rounds.length > 0)] }));
}

export function updateGame<G extends Game>(id: string, fn: (g: G) => G) {
  setState((s) => ({ ...s, games: s.games.map((g) => (g.id === id ? fn(g as G) : g)) }));
}

export function deleteGame(id: string) {
  setState((s) => ({ ...s, games: s.games.filter((g) => g.id !== id) }));
}

export function setSound(sound: boolean) {
  setState((s) => ({ ...s, sound }));
}

export function setLang(lang: Lang) {
  setState((s) => ({ ...s, lang }));
}

// Keep tabs in sync if the app is open twice.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      state = load();
      listeners.forEach((l) => l());
    }
  });
}
