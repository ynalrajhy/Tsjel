import { describe, expect, it } from "vitest";
import { koutBidPoints, koutRows, koutTotals, koutWinner } from "./kout";
import { balootTotals, balootWinner } from "./baloot";
import { handRoundDeltas, handIsOver, handRanking, handTotals } from "./hand";
import type { BalootGame, HandGame, KoutGame } from "./types";

const kout = (over: Partial<KoutGame>): KoutGame => ({
  id: "k", type: "kout", createdAt: 0, teams: ["A", "B"], target: 51, penalty: 10, rounds: [], ...over,
});
const baloot = (over: Partial<BalootGame>): BalootGame => ({
  id: "b", type: "baloot", createdAt: 0, teams: ["A", "B"], penalty: 10, rounds: [], ...over,
});
const hand = (over: Partial<HandGame>): HandGame => ({
  id: "h", type: "hand", createdAt: 0, players: ["P1", "P2", "P3", "P4"], totalRounds: 9, penalty: 100, rounds: [], ...over,
});

describe("Kout", () => {
  it("bid points match the original app", () => {
    expect(koutBidPoints("M")).toEqual({ made: 5, failed: 5 });
    expect(koutBidPoints("5")).toEqual({ made: 5, failed: 10 });
    expect(koutBidPoints("8")).toEqual({ made: 8, failed: 16 });
    expect(koutBidPoints("9")).toEqual({ made: 36, failed: 18 });
  });

  it("made bid scores for bidder, failed bid scores double for the others", () => {
    const g = kout({
      rounds: [
        { kind: "bid", team: 0, bid: "6", made: true },
        { kind: "bid", team: 0, bid: "7", made: false },
        { kind: "penalty", team: 1, points: 10 },
      ],
    });
    expect(koutRows(g).map((r) => r.totals)).toEqual([[6, 0], [6, 14], [6, 4]]);
  });

  it("ends when a team reaches the target", () => {
    const g = kout({ rounds: [{ kind: "bid", team: 1, bid: "9", made: true }, { kind: "bid", team: 1, bid: "8", made: true }] });
    expect(koutTotals(g)).toEqual([0, 44]);
    expect(koutWinner(g)).toBe(null);
    g.rounds.push({ kind: "bid", team: 0, bid: "5", made: false });
    expect(koutWinner(g)).toBe(1);
  });

  it("never ends with no target", () => {
    const g = kout({ target: null, rounds: Array(10).fill({ kind: "bid", team: 0, bid: "9", made: true }) });
    expect(koutWinner(g)).toBe(null);
  });
});

describe("Baloot", () => {
  it("adds points and ends at 152", () => {
    const g = baloot({ rounds: [{ kind: "score", points: [100, 26] }, { kind: "penalty", team: 0, points: 10 }] });
    expect(balootTotals(g)).toEqual([90, 26]);
    expect(balootWinner(g)).toBe(null);
    g.rounds.push({ kind: "score", points: [62, 0] });
    expect(balootWinner(g)).toBe(0);
  });

  it("a tie above 152 keeps playing", () => {
    const g = baloot({ rounds: [{ kind: "score", points: [160, 160] }] });
    expect(balootWinner(g)).toBe(null);
  });
});

describe("Hand", () => {
  it("regular hand: winner -60, others +200", () => {
    expect(handRoundDeltas({ kind: "hand", winner: 0, handType: "regular", nzol: [null, null, null, null], fromWho: null }, 4))
      .toEqual([-60, 200, 200, 200]);
  });

  it("players who went down pay their cards × multiplier, discarder pays +50", () => {
    expect(handRoundDeltas({ kind: "hand", winner: 2, handType: "jokerColored", nzol: [null, 15, null, 30], fromWho: 1 }, 4))
      .toEqual([400, 15 * 4 + 50, -120, 120]);
  });

  it("nobody finished: everyone +100; penalty adds points", () => {
    expect(handRoundDeltas({ kind: "none" }, 3)).toEqual([100, 100, 100]);
    expect(handRoundDeltas({ kind: "penalty", player: 1, points: 100 }, 3)).toEqual([0, 100, 0]);
  });

  it("game ends after the chosen number of rounds, penalties don't count, lowest wins", () => {
    const g = hand({ totalRounds: 2, players: ["A", "B", "C"] });
    g.rounds.push({ kind: "hand", winner: 1, handType: "regular", nzol: [null, null, null], fromWho: null });
    g.rounds.push({ kind: "penalty", player: 0, points: 50 });
    expect(handIsOver(g)).toBe(false);
    g.rounds.push({ kind: "hand", winner: 2, handType: "finished", nzol: [null, null, null], fromWho: null });
    expect(handIsOver(g)).toBe(true);
    expect(handTotals(g)).toEqual([350, 40, 170]);
    expect(handRanking(g)).toEqual([1, 2, 0]);
  });
});

import { currentDealer, dealerStartFor } from "./dealer";

describe("Dealer", () => {
  it("alternates teams in Kout and skips penalties", () => {
    const g = kout({ dealer: 1 });
    expect(currentDealer(g)).toBe(1);
    g.rounds.push({ kind: "bid", team: 0, bid: "5", made: true });
    expect(currentDealer(g)).toBe(0);
    g.rounds.push({ kind: "penalty", team: 0, points: 10 });
    expect(currentDealer(g)).toBe(0);
  });

  it("moves to the next player in Hand and can be changed mid-game", () => {
    const g = hand({ players: ["A", "B", "C"] });
    g.rounds.push({ kind: "none" }, { kind: "none" });
    expect(currentDealer(g)).toBe(2);
    g.dealer = dealerStartFor(g, 0);
    expect(currentDealer(g)).toBe(0);
    g.rounds.push({ kind: "none" });
    expect(currentDealer(g)).toBe(1);
  });
});
