import type { HandGame, HandRound, HandType, ScoreRow } from "./types";

/**
 * In Hand the LOWEST total wins, so good things are negative and bad things positive.
 * Six levels, each worth double the one before (Yousef's table, Dec 2026):
 * the winner's minus, what a player who never laid down pays, and the multiplier
 * for the cards still in hand of a player who did lay down.
 * The keys are stored in saved games, so they keep their old names; the labels are in i18n.
 */
export const HAND_TYPES: Record<HandType, { winner: number; others: number; nzolMultiplier: number }> = {
  finished: { winner: -30, others: 100, nzolMultiplier: 1 }, // تخليصة
  regular: { winner: -60, others: 200, nzolMultiplier: 2 }, // هند عادي
  jokerColored: { winner: -120, others: 400, nzolMultiplier: 4 }, // هند جيكر
  oneJokerColored: { winner: -240, others: 800, nzolMultiplier: 8 }, // هند جيكر أو لون
  twoJokersColored: { winner: -480, others: 1600, nzolMultiplier: 16 }, // جيكرين، أو جيكر ولون
  zat: { winner: -960, others: 3200, nzolMultiplier: 32 }, // زات
};

export const HAND_TYPE_ORDER: HandType[] = [
  "finished",
  "regular",
  "jokerColored",
  "oneJokerColored",
  "twoJokersColored",
  "zat",
];

/** Extra points for the player who discarded the card the winner finished with. */
export const FROM_WHO_POINTS = 50;
/** When nobody finishes the round, every player gets this. */
export const NOBODY_POINTS = 100;

export function handRoundDeltas(round: HandRound, playerCount: number): number[] {
  const d = new Array(playerCount).fill(0);
  if (round.kind === "none") return d.map(() => NOBODY_POINTS);
  if (round.kind === "penalty") {
    // Penalty makes the score worse, and in Hand worse = higher.
    d[round.player] = round.points;
    return d;
  }
  const cfg = HAND_TYPES[round.handType];
  for (let i = 0; i < playerCount; i++) {
    if (i === round.winner) {
      d[i] = cfg.winner;
    } else {
      const nz = round.nzol[i];
      d[i] = nz !== null && nz !== undefined ? nz * cfg.nzolMultiplier : cfg.others;
    }
  }
  if (round.fromWho !== null && round.fromWho !== round.winner) {
    d[round.fromWho] += FROM_WHO_POINTS;
  }
  return d;
}

export function handRows(game: HandGame): ScoreRow[] {
  const n = game.players.length;
  let totals = new Array(n).fill(0);
  return game.rounds.map((r) => {
    const deltas = handRoundDeltas(r, n);
    totals = totals.map((t, i) => t + deltas[i]);
    return { deltas, totals };
  });
}

export function handTotals(game: HandGame): number[] {
  const rows = handRows(game);
  return rows.length ? rows[rows.length - 1].totals : new Array(game.players.length).fill(0);
}

/** Rounds actually played (penalties are not rounds). */
export function handPlayedRounds(game: HandGame): number {
  return game.rounds.filter((r) => r.kind !== "penalty").length;
}

export function handIsOver(game: HandGame): boolean {
  return handPlayedRounds(game) >= game.totalRounds;
}

/** Player indexes sorted from best (lowest) to worst. */
export function handRanking(game: HandGame): number[] {
  const totals = handTotals(game);
  return totals.map((_, i) => i).sort((a, b) => totals[a] - totals[b]);
}
