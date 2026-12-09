import type { Game } from "../games/types";
import { addGame, newId, updateGame } from "./store";
import { navigate } from "./router";
import { shareText } from "./share";
import { resultText } from "./gameText";
import { translate, type Lang } from "./i18n";
import { toast } from "../components/Toast";
import { dealerStartFor } from "../games/dealer";
import { tapFeedback } from "./feedback";

export function addRound<G extends Game>(id: string, round: G["rounds"][number]) {
  tapFeedback();
  updateGame<G>(id, (g) => ({ ...g, rounds: [...g.rounds, round] as G["rounds"] }));
}

export function removeRound(id: string, index: number) {
  updateGame<Game>(id, (g) => ({ ...g, rounds: g.rounds.filter((_, i) => i !== index) as Game["rounds"], finishedAt: undefined } as Game));
}

export function finishGame(id: string) {
  updateGame<Game>(id, (g) => (g.finishedAt ? g : { ...g, finishedAt: Date.now() }));
}

/** Re-open a finished game by removing its last round. */
export function reopenGame(game: Game) {
  updateGame<Game>(game.id, (g) => ({ ...g, rounds: g.rounds.slice(0, -1) as Game["rounds"], finishedAt: undefined } as Game));
}

/** Start a fresh game with the same names and settings. */
export function rematch(game: Game) {
  const fresh = { ...game, id: newId(), createdAt: Date.now(), finishedAt: undefined, rounds: [] } as Game;
  addGame(fresh);
  navigate({ name: "game", id: fresh.id }, true);
}

export async function shareResult(game: Game, lang: Lang) {
  const r = await shareText(resultText(game, lang));
  if (r === "copied") toast(translate(lang, "copied"));
}

/** Re-open a game that was ended by hand (no round removed). */
export function unfinishGame(id: string) {
  updateGame<Game>(id, (g) => ({ ...g, finishedAt: undefined }));
}

/** Make `who` the dealer for the current round. */
export function setDealer(game: Game, who: number) {
  updateGame<Game>(game.id, (g) => ({ ...g, dealer: dealerStartFor(g, who) }));
}
