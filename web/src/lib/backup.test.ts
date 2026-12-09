import { describe, expect, it } from "vitest";
import { backupJson, restoreBackup } from "./backup";
import { addGame, deleteGame, getState } from "./store";
import type { KoutGame } from "../games/types";

const game = (id: string): KoutGame => ({
  id, type: "kout", createdAt: 1, teams: ["A", "B"], target: 101, penalty: 0, rounds: [{ kind: "bid", team: 0, bid: "5", made: true }],
});

describe("backup", () => {
  it("restores missing games and never overwrites existing ones", () => {
    addGame(game("one"));
    addGame(game("two"));
    const file = backupJson();
    deleteGame("two");
    expect(restoreBackup(file)).toBe(1);
    expect(getState().games.map((g) => g.id).sort()).toEqual(["one", "two"]);
    expect(restoreBackup(file)).toBe(0);
  });

  it("refuses files that are not a Tsjel backup", () => {
    expect(restoreBackup("hello")).toBe(null);
    expect(restoreBackup(JSON.stringify({ games: [] }))).toBe(null);
  });
});
