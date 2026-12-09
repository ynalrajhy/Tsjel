import { describe, expect, it } from "vitest";
import { cleanDigits, parseDigits } from "./format";
import { addGame, getState } from "./store";
import type { KoutGame } from "../games/types";

describe("typed numbers", () => {
  it("turns Arabic and Persian digits into 0-9", () => {
    expect(cleanDigits("٢٥")).toBe("25");
    expect(cleanDigits("۱۲")).toBe("12");
    expect(parseDigits("٢٥")).toBe(25);
  });
  it("drops anything that is not a digit and keeps at most 4", () => {
    expect(cleanDigits("1a2-3 ٤5")).toBe("1234");
    expect(parseDigits("")).toBe(0);
  });
});

describe("starting a game", () => {
  const kout = (id: string, rounds: KoutGame["rounds"], finishedAt?: number): KoutGame => ({
    id, type: "kout", createdAt: 1, finishedAt, teams: ["A", "B"], target: 101, penalty: 0, rounds,
  });
  it("drops unfinished games that never got a round, keeps everything else", () => {
    addGame(kout("empty", []));
    addGame(kout("played", [{ kind: "bid", team: 0, bid: "5", made: true }]));
    addGame(kout("finished-empty", [], 5));
    addGame(kout("new", []));
    expect(getState().games.map((g) => g.id)).toEqual(["new", "finished-empty", "played"]);
  });
});
