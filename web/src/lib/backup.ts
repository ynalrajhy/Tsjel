import type { Game } from "../games/types";
import { getState, setState } from "./store";

/**
 * Backups. Games live only in this browser, and some phones (iPhone Safari) can erase
 * a website's saved data after a while. A backup file is a copy the player keeps.
 */

/** Ask the browser to keep our data even when the phone runs low on space (ignored where not supported). */
export function askToKeepData() {
  try {
    navigator.storage?.persist?.().catch(() => {});
  } catch {
    /* not supported */
  }
}

export function backupJson(): string {
  const { games } = getState();
  return JSON.stringify({ app: "tsjel", version: 1, savedAt: new Date().toISOString(), games }, null, 1);
}

/** Download the backup as a file named like tsjel-2026-12-09.json. */
export function downloadBackup() {
  const blob = new Blob([backupJson()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `tsjel-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function looksLikeGame(g: unknown): g is Game {
  if (!g || typeof g !== "object") return false;
  const x = g as Record<string, unknown>;
  return typeof x.id === "string" && (x.type === "kout" || x.type === "baloot" || x.type === "hand") && Array.isArray(x.rounds);
}

/**
 * Add the games from a backup. Games already on this phone (same id) are kept as they are,
 * so restoring never overwrites or deletes anything.
 * Returns how many games were added, or null when the text is not a Tsjel backup.
 */
export function restoreBackup(text: string): number | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const d = data as { app?: unknown; games?: unknown };
  if (!d || d.app !== "tsjel" || !Array.isArray(d.games)) return null;
  const incoming = d.games.filter(looksLikeGame);
  const have = new Set(getState().games.map((g) => g.id));
  const added = incoming.filter((g) => !have.has(g.id));
  if (added.length) setState((s) => ({ ...s, games: [...s.games, ...added] }));
  return added.length;
}
