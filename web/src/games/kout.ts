import type { KoutBid, KoutGame, KoutRound, ScoreRow } from "./types";

export const KOUT_BIDS: KoutBid[] = ["M", "5", "6", "7", "8", "9"];

/**
 * Points for a bid.
 * - Made: the bidding team scores the bid (9 = بون / كوت scores 36).
 * - Failed: the other team scores double the bid (9 → 18), except
 *   a forced bid (ملزومة) which only gives the other team 5.
 */
export function koutBidPoints(bid: KoutBid): { made: number; failed: number } {
  switch (bid) {
    case "M":
      return { made: 5, failed: 5 };
    case "9":
      return { made: 36, failed: 18 };
    default: {
      const n = Number(bid);
      return { made: n, failed: n * 2 };
    }
  }
}

export function koutRoundDeltas(round: KoutRound): [number, number] {
  const d: [number, number] = [0, 0];
  if (round.kind === "penalty") {
    d[round.team] = -round.points;
    return d;
  }
  const pts = koutBidPoints(round.bid);
  if (round.made) d[round.team] = pts.made;
  else d[round.team === 0 ? 1 : 0] = pts.failed;
  return d;
}

export function koutRows(game: KoutGame): ScoreRow[] {
  let totals = [0, 0];
  return game.rounds.map((r) => {
    const deltas = koutRoundDeltas(r);
    totals = [totals[0] + deltas[0], totals[1] + deltas[1]];
    return { deltas, totals };
  });
}

export function koutTotals(game: KoutGame): [number, number] {
  const rows = koutRows(game);
  const last = rows[rows.length - 1];
  return last ? [last.totals[0], last.totals[1]] : [0, 0];
}

/** Index of the winning team, or null while the game is still going. */
export function koutWinner(game: KoutGame): 0 | 1 | null {
  if (game.target === null) return null;
  const [a, b] = koutTotals(game);
  if (a >= game.target && a > b) return 0;
  if (b >= game.target && b > a) return 1;
  return null;
}
