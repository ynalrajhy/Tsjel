import type { BalootGame, BalootRound, ScoreRow } from "./types";

export const BALOOT_TARGET = 152;

export function balootRoundDeltas(round: BalootRound): [number, number] {
  if (round.kind === "score") return [round.points[0], round.points[1]];
  const d: [number, number] = [0, 0];
  d[round.team] = -round.points;
  return d;
}

export function balootRows(game: BalootGame): ScoreRow[] {
  let totals = [0, 0];
  return game.rounds.map((r) => {
    const deltas = balootRoundDeltas(r);
    totals = [totals[0] + deltas[0], totals[1] + deltas[1]];
    return { deltas, totals };
  });
}

export function balootTotals(game: BalootGame): [number, number] {
  const rows = balootRows(game);
  const last = rows[rows.length - 1];
  return last ? [last.totals[0], last.totals[1]] : [0, 0];
}

/** First team to reach 152 wins. If both pass 152 the higher score wins; a tie keeps playing. */
export function balootWinner(game: BalootGame): 0 | 1 | null {
  const [a, b] = balootTotals(game);
  if (a < BALOOT_TARGET && b < BALOOT_TARGET) return null;
  if (a === b) return null;
  return a > b ? 0 : 1;
}
