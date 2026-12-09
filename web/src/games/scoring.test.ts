import { describe, expect, it } from "vitest";
import { koutBidPoints, koutRows, koutTotals, koutWinner } from "./kout";
import { balootNeedsBuyer, balootTotals, balootWinner } from "./baloot";
import { HAND_TYPE_ORDER, HAND_TYPES } from "./hand";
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
    const g = kout({ target: 101, rounds: [{ kind: "bid", team: 0, bid: "5", made: true }, { kind: "bid", team: 1, bid: "9", made: true }, { kind: "bid", team: 1, bid: "9", made: true }] });
    expect(koutTotals(g)).toEqual([5, 72]);
    expect(koutWinner(g)).toBe(null);
    g.rounds.push({ kind: "bid", team: 1, bid: "9", made: true });
    expect(koutWinner(g)).toBe(1);
  });

  it("51 while the other team has nothing wins, even when the target is 101", () => {
    const g = kout({ target: 101, rounds: [{ kind: "bid", team: 0, bid: "8", made: true }, { kind: "bid", team: 0, bid: "9", made: true }] });
    expect(koutTotals(g)).toEqual([44, 0]);
    expect(koutWinner(g)).toBe(null);
    g.rounds.push({ kind: "bid", team: 0, bid: "7", made: true });
    expect(koutWinner(g)).toBe(0);
    const h = kout({ target: 101, rounds: [{ kind: "bid", team: 0, bid: "5", made: true }, { kind: "bid", team: 1, bid: "9", made: true }, { kind: "bid", team: 1, bid: "8", made: true }] });
    expect(koutTotals(h)).toEqual([5, 44]);
    h.rounds.push({ kind: "bid", team: 1, bid: "7", made: true });
    expect(koutWinner(h)).toBe(null); // 51 but the other team has 5
  });

  it("making بون (9) in the first round wins at once; later rounds or failing do not", () => {
    expect(koutWinner(kout({ target: 101, rounds: [{ kind: "bid", team: 1, bid: "9", made: true }] }))).toBe(1);
    expect(koutWinner(kout({ target: 101, rounds: [{ kind: "penalty", team: 0, points: 10 }, { kind: "bid", team: 0, bid: "9", made: true }] }))).toBe(0);
    expect(koutWinner(kout({ target: 101, rounds: [{ kind: "bid", team: 0, bid: "9", made: false }] }))).toBe(null);
    expect(koutWinner(kout({ target: 101, rounds: [{ kind: "bid", team: 0, bid: "5", made: true }, { kind: "bid", team: 1, bid: "9", made: true }] }))).toBe(null);
  });

  it("never ends with no target", () => {
    const g = kout({ target: null, rounds: Array(10).fill({ kind: "bid", team: 0, bid: "9", made: true }) });
    expect(koutTotals(g)).toEqual([360, 0]);
    expect(koutWinner(g)).toBe(null);
  });
});

describe("Baloot", () => {
  it("adds points and ends at 152", () => {
    const g = baloot({ rounds: [{ kind: "score", points: [100, 26] }, { kind: "penalty", team: 1, points: 10 }] });
    expect(balootTotals(g)).toEqual([110, 26]); // B made the mistake, so A gets the 10
    expect(balootWinner(g)).toBe(null);
    g.rounds.push({ kind: "score", points: [42, 0] });
    expect(balootWinner(g)).toBe(0);
  });

  it("a tie above 152: the buyer wins; with no buyer the game keeps going", () => {
    expect(balootNeedsBuyer(baloot({ rounds: [{ kind: "score", points: [140, 144] }] }), [20, 16])).toBe(true);
    expect(balootNeedsBuyer(baloot({ rounds: [{ kind: "score", points: [140, 144] }] }), [20, 10])).toBe(false);
    expect(balootWinner(baloot({ rounds: [{ kind: "score", points: [160, 160], buyer: 1 }] }))).toBe(1);
    expect(balootWinner(baloot({ rounds: [{ kind: "score", points: [160, 160] }] }))).toBe(null);
  });
});

describe("Hand", () => {
  it("uses Yousef's table: six levels, each double the one before", () => {
    // Written out by hand on purpose, so a typo in the code can't pass by copying itself.
    expect(HAND_TYPE_ORDER.map((h) => [HAND_TYPES[h].winner, HAND_TYPES[h].others, HAND_TYPES[h].nzolMultiplier])).toEqual([
      [-30, 100, 1], // تخليصة
      [-60, 200, 2], // هند عادي
      [-120, 400, 4], // هند جيكر
      [-240, 800, 8], // جيكر أو لون
      [-480, 1600, 16], // جيكرين، أو جيكر ولون
      [-960, 3200, 32], // زات
    ]);
  });

  it("زات: winner -960, never laid down +3200, laid down 10 in hand = 320", () => {
    expect(handRoundDeltas({ kind: "hand", winner: 0, handType: "zat", nzol: [null, 10, null], fromWho: null }, 3)).toEqual([-960, 320, 3200]);
  });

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
