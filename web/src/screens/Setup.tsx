import { useState } from "react";
import type { Game, GameType, HandGame } from "../games/types";
import { Header } from "../components/Header";
import { useT } from "../lib/useT";
import { addGame, getState, newId } from "../lib/store";
import { navigate } from "../lib/router";
import { PLAYER_COLORS, TEAM_COLORS } from "../lib/colors";
import { BALOOT_TARGET } from "../games/baloot";

function Stepper({ value, onChange, min, max, step = 1 }: { value: number; onChange: (n: number) => void; min: number; max: number; step?: number }) {
  return (
    <div className="stepper">
      <button className="icon-btn" onClick={() => onChange(Math.max(min, value - step))} disabled={value <= min} aria-label="-">−</button>
      <span className="stepper-value">{value}</span>
      <button className="icon-btn" onClick={() => onChange(Math.min(max, value + step))} disabled={value >= max} aria-label="+">+</button>
    </div>
  );
}

/** Settings and names from the last game of this type, so friends don't retype their names every time. */
function lastOf<T extends GameType>(type: T) {
  return getState().games.find((g) => g.type === type) as Extract<Game, { type: T }> | undefined;
}

export function Setup({ type }: { type: GameType }) {
  const { t } = useT();
  const prevTeams = type !== "hand" ? lastOf(type)?.teams : undefined;
  const prevHand = type === "hand" ? lastOf("hand") : undefined;
  const prevKout = type === "kout" ? lastOf("kout") : undefined;

  const [teams, setTeams] = useState<[string, string]>(prevTeams ?? ["", ""]);
  const [target, setTarget] = useState<51 | 101 | null>(prevKout ? prevKout.target : 101);
  const [penalty, setPenalty] = useState<number>(lastOf(type)?.penalty ?? (type === "hand" ? 100 : 0));
  const [count, setCount] = useState(prevHand?.players.length ?? 4);
  const [players, setPlayers] = useState<string[]>(() => {
    const base = prevHand?.players ?? [];
    return Array.from({ length: 6 }, (_, i) => base[i] ?? "");
  });
  const [rounds, setRounds] = useState(prevHand?.totalRounds ?? 9);

  const start = () => {
    const common = { id: newId(), createdAt: Date.now(), penalty };
    const teamNames: [string, string] = [teams[0].trim() || t("team1"), teams[1].trim() || t("team2")];
    let game: Game;
    if (type === "kout") game = { ...common, type, teams: teamNames, target, rounds: [] };
    else if (type === "baloot") game = { ...common, type, teams: teamNames, rounds: [] };
    else {
      const names = players.slice(0, count).map((p, i) => p.trim() || `${t("player")} ${i + 1}`);
      game = { ...common, type, players: names, totalRounds: rounds, rounds: [] } satisfies HandGame;
    }
    addGame(game);
    navigate({ name: "game", id: game.id }, true);
  };

  return (
    <div className="page">
      <Header title={t(`game.${type}`)} subtitle={t(`game.${type}.desc`)} />
      <div className="setup">
        {type === "kout" && (
          <section className="card">
            <h3>{t("target")}</h3>
            <div className="seg three">
              {([51, 101, null] as const).map((v) => (
                <button key={String(v)} className={`seg-btn ${target === v ? "on" : ""}`} onClick={() => setTarget(v)}>
                  {v ?? t("noLimit")}
                </button>
              ))}
            </div>
          </section>
        )}

        {type === "baloot" && (
          <section className="card info-card">
            <span className="big-number">{BALOOT_TARGET}</span>
            <span className="muted">{t("game.baloot.desc")}</span>
          </section>
        )}

        {type !== "hand" ? (
          <section className="card">
            <h3>{t("teamNames")}</h3>
            {[0, 1].map((i) => (
              <label key={i} className="text-field" style={{ ["--team" as string]: TEAM_COLORS[i] }}>
                <span className="dot" />
                <input
                  value={teams[i]}
                  placeholder={i === 0 ? t("team1") : t("team2")}
                  maxLength={16}
                  onChange={(e) => {
                    const next: [string, string] = [...teams];
                    next[i] = e.target.value;
                    setTeams(next);
                  }}
                />
              </label>
            ))}
          </section>
        ) : (
          <>
            <section className="card">
              <h3>{t("playerCount")}</h3>
              <div className="seg five">
                {[2, 3, 4, 5, 6].map((n) => (
                  <button key={n} className={`seg-btn ${count === n ? "on" : ""}`} onClick={() => setCount(n)}>{n}</button>
                ))}
              </div>
            </section>
            <section className="card">
              <h3>{t("playerNames")}</h3>
              <div className="names-grid">
                {players.slice(0, count).map((p, i) => (
                  <label key={i} className="text-field" style={{ ["--team" as string]: PLAYER_COLORS[i] }}>
                    <span className="dot" />
                    <input
                      value={p}
                      placeholder={`${t("player")} ${i + 1}`}
                      maxLength={14}
                      onChange={(e) => {
                        const next = [...players];
                        next[i] = e.target.value;
                        setPlayers(next);
                      }}
                    />
                  </label>
                ))}
              </div>
            </section>
            <section className="card row between">
              <h3>{t("rounds")}</h3>
              <Stepper value={rounds} onChange={setRounds} min={1} max={20} />
            </section>
          </>
        )}

        <section className="card">
          <div className="row between">
            <h3>{t("penalty")}</h3>
            <Stepper value={penalty} onChange={setPenalty} min={0} max={type === "hand" ? 1000 : 100} step={type === "hand" ? 50 : 5} />
          </div>
          <p className="muted small">{penalty === 0 ? t("penaltyHint") : type === "hand" ? t("penaltyHandHint") : type === "baloot" ? t("penaltyBalootHint") : t("penaltyKoutHint")}</p>
        </section>
      </div>
      <div className="controls sticky">
        <button className="btn primary tall" onClick={start}>{t("start")}</button>
      </div>
    </div>
  );
}
