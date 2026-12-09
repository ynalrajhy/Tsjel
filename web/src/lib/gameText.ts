import type { Game } from "../games/types";
import { koutTotals, koutWinner } from "../games/kout";
import { balootTotals, balootWinner } from "../games/baloot";
import { handRanking, handTotals } from "../games/hand";
import { translate, type Lang } from "./i18n";

/** Plain-text result for sharing on WhatsApp etc. */
export function resultText(game: Game, lang: Lang): string {
  const t = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate(lang, k, p);
  const title = `${t("appName")} · ${t(`game.${game.type}`)}`;
  if (game.type === "hand") {
    const totals = handTotals(game);
    const lines = handRanking(game).map((i, place) => `${place + 1}. ${game.players[i]}: ${totals[i]}`);
    return [title, ...lines].join("\n");
  }
  const [a, b] = game.type === "kout" ? koutTotals(game) : balootTotals(game);
  const winner = game.type === "kout" ? koutWinner(game) : balootWinner(game);
  const lead = winner !== null ? t("wins", { name: game.teams[winner] }) : a === b ? t("tie") : t("wins", { name: game.teams[a > b ? 0 : 1] });
  return `${title}\n${game.teams[0]} ${a} — ${b} ${game.teams[1]}\n${lead}`;
}

/** Totals in display order + a short status line, used on the home and history lists. */
export function gameSummary(game: Game): { names: string[]; totals: number[] } {
  if (game.type === "hand") return { names: game.players, totals: handTotals(game) };
  return { names: game.teams, totals: game.type === "kout" ? koutTotals(game) : balootTotals(game) };
}
