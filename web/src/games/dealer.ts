import type { Game } from "./types";

/**
 * Who deals now.
 * Seats alternate between the two teams, so in Kout and Baloot the deal
 * passes to the other team every round. In Hand it moves to the next player.
 * Penalties are not rounds, so they don't move the deal.
 */
export function dealerCount(game: Game): number {
  return game.type === "hand" ? game.players.length : 2;
}

export function playedRounds(game: Game): number {
  return game.rounds.filter((r) => r.kind !== "penalty").length;
}

export function currentDealer(game: Game): number {
  const n = dealerCount(game);
  return ((game.dealer ?? 0) + playedRounds(game)) % n;
}

/** The `dealer` value to store so that `who` is the one dealing right now. */
export function dealerStartFor(game: Game, who: number): number {
  const n = dealerCount(game);
  return (((who - playedRounds(game)) % n) + n) % n;
}
