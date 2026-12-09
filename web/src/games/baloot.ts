import type { BalootGame, BalootRound, ScoreRow } from "./types";

export const BALOOT_TARGET = 152;
/** A round above this for one team is unusual (a normal round is 16 or 26 plus projects): ask before saving. */
export const BALOOT_BIG_ROUND = 100;

export function balootRoundDeltas(round: BalootRound): [number, number] {
  if (round.kind === "score") return [round.points[0], round.points[1]];
  // A penalty gives its points to the other team (it does not take them from the team that erred).
  const d: [number, number] = [0, 0];
  d[round.team === 0 ? 1 : 0] = round.points;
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

/**
 * First team to reach 152 wins. If both pass 152 the higher score wins.
 * If they are tied at 152 or more, the team that bought that round wins;
 * without a buyer (e.g. the tie came from a penalty) the game keeps going.
 */
export function balootWinner(game: BalootGame): 0 | 1 | null {
  const [a, b] = balootTotals(game);
  if (a < BALOOT_TARGET && b < BALOOT_TARGET) return null;
  if (a !== b) return a > b ? 0 : 1;
  const last = game.rounds[game.rounds.length - 1];
  return last?.kind === "score" && last.buyer !== undefined ? last.buyer : null;
}

/** True when adding these points would leave both teams tied at 152 or more (so we must ask who bought). */
export function balootNeedsBuyer(game: BalootGame, points: [number, number]): boolean {
  const [a, b] = balootTotals(game);
  const na = a + points[0];
  const nb = b + points[1];
  return na === nb && na >= BALOOT_TARGET;
}
