export type GameType = "kout" | "baloot" | "hand";
export type TeamIndex = 0 | 1;

/* ---------- Kout ---------- */
// "M" = ملزومة: a forced bid of 5 when everybody passed.
export type KoutBid = "M" | "5" | "6" | "7" | "8" | "9";
export type KoutRound =
  | { kind: "bid"; team: TeamIndex; bid: KoutBid; made: boolean }
  | { kind: "penalty"; team: TeamIndex; points: number };

export interface KoutGame {
  id: string;
  type: "kout";
  createdAt: number;
  finishedAt?: number;
  teams: [string, string];
  /** Score that ends the game. null = no limit (players stop when they want). */
  target: 51 | 101 | null;
  penalty: number;
  /** Team that dealt the first round (dealing alternates between teams each round). */
  dealer?: number;
  rounds: KoutRound[];
}

/* ---------- Baloot ---------- */
export type BalootRound =
  /** `buyer` is only asked (and saved) when this round leaves both teams tied at 152 or more. */
  | { kind: "score"; points: [number, number]; buyer?: TeamIndex }
  /** `team` is the team that made the mistake; the points go to the other team. */
  | { kind: "penalty"; team: TeamIndex; points: number };

export interface BalootGame {
  id: string;
  type: "baloot";
  createdAt: number;
  finishedAt?: number;
  teams: [string, string];
  penalty: number;
  /** Team that dealt the first round. */
  dealer?: number;
  rounds: BalootRound[];
}

/* ---------- Hand ---------- */
export type HandType =
  | "regular"
  | "jokerColored"
  | "oneJokerColored"
  | "twoJokersColored"
  | "zat"
  | "finished";

export type HandRound =
  | {
      kind: "hand";
      winner: number;
      handType: HandType;
      /** Value of the cards each player put down (نزول). null = did not go down. */
      nzol: (number | null)[];
      /** Player who discarded the winning card (+50). null = nobody. */
      fromWho: number | null;
    }
  | { kind: "none" } // nobody finished: everybody gets +100
  | { kind: "penalty"; player: number; points: number };

export interface HandGame {
  id: string;
  type: "hand";
  createdAt: number;
  finishedAt?: number;
  players: string[];
  totalRounds: number;
  penalty: number;
  /** Player who dealt the first round (dealing moves to the next player each round). */
  dealer?: number;
  rounds: HandRound[];
}

export type Game = KoutGame | BalootGame | HandGame;

/** One row of the score table: what changed this round and the running totals after it. */
export interface ScoreRow {
  deltas: number[];
  totals: number[];
}
