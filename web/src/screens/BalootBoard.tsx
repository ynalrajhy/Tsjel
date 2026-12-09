import { useEffect, useMemo, useRef, useState } from "react";
import type { BalootGame, TeamIndex } from "../games/types";
import { BALOOT_BIG_ROUND, BALOOT_TARGET, balootNeedsBuyer, balootRows, balootTotals, balootWinner } from "../games/baloot";
import { Header } from "../components/Header";
import { ScoreTable } from "../components/ScoreTable";
import { TeamTotals } from "../components/TeamTotals";
import { GameOver } from "../components/GameOver";
import { ConfirmSheet, Sheet } from "../components/Sheet";
import { FlagIcon, MoreIcon, TrashIcon, UndoIcon } from "../components/Icons";
import { toast } from "../components/Toast";
import { useT } from "../lib/useT";
import { TEAM_COLORS } from "../lib/colors";
import { addRound, finishGame, reopenGame, rematch, removeRound, shareResult, setDealer, unfinishGame } from "../lib/gameActions";
import { deleteGame } from "../lib/store";
import { navigate } from "../lib/router";
import { cleanDigits, parseDigits, signed } from "../lib/format";
import { currentDealer } from "../games/dealer";
import { useCelebrate } from "../lib/useCelebrate";
import { SoundMenuItem } from "../components/SoundMenuItem";

export function BalootBoard({ game }: { game: BalootGame }) {
  const { t, lang } = useT();
  const [inputs, setInputs] = useState(["", ""]);
  const [sheet, setSheet] = useState<null | "penalty" | "menu" | "undo" | "end" | "delete" | "buyer" | "big" | { row: number }>(null);
  /** Points waiting for the "who bought?" answer when they would leave both teams tied above 152. */
  const [pending, setPending] = useState<[number, number] | null>(null);
  const close = () => setSheet(null);
  const firstInput = useRef<HTMLInputElement>(null);

  const rows = useMemo(() => balootRows(game), [game]);
  const totals = balootTotals(game);
  const winner = balootWinner(game);
  const finished = !!game.finishedAt;
  useCelebrate(finished);
  const dealer = finished ? null : currentDealer(game);

  useEffect(() => {
    if (winner !== null && !finished) finishGame(game.id);
  }, [winner, finished, game.id]);

  const labels = game.rounds.map((r) => (r.kind === "penalty" ? `${t("addPenalty")} · ${game.teams[r.team]}` : null));

  const submit = () => {
    const a = parseDigits(inputs[0]);
    const b = parseDigits(inputs[1]);
    if (a <= 0 && b <= 0) {
      toast(t("needPoints"));
      firstInput.current?.focus();
      return;
    }
    const points: [number, number] = [Math.max(0, a), Math.max(0, b)];
    (document.activeElement as HTMLElement | null)?.blur();
    // A typo like 160 instead of 16 would end the game at once, so ask first.
    if (Math.max(...points) > BALOOT_BIG_ROUND) {
      setPending(points);
      setSheet("big");
      return;
    }
    save(points);
  };

  /** Save the round, first asking "who bought?" if it leaves both teams tied at 152 or more. */
  const save = (points: [number, number]) => {
    if (balootNeedsBuyer(game, points)) {
      setPending(points);
      setSheet("buyer");
      return;
    }
    addRound<BalootGame>(game.id, { kind: "score", points });
    setPending(null);
    setInputs(["", ""]);
    close();
  };

  const saveWithBuyer = (buyer: TeamIndex) => {
    if (!pending) return;
    addRound<BalootGame>(game.id, { kind: "score", points: pending, buyer });
    setPending(null);
    setInputs(["", ""]);
    close();
  };

  // The rules can pick a winner the scores alone don't show (Baloot tie: the buyer wins).
  const first = winner ?? (totals[0] >= totals[1] ? 0 : 1);
  const finalOrder = [first, first === 0 ? 1 : 0];
  const isTie = winner === null && totals[0] === totals[1];

  return (
    <div className="board">
      <Header
        title={t("game.baloot")}
        subtitle={`${t("target")}: ${BALOOT_TARGET}`}
        actions={
          <>
            {!finished && game.rounds.length > 0 && (
              <button className="icon-btn" onClick={() => setSheet("undo")} aria-label={t("undo")}><UndoIcon /></button>
            )}
            <button className="icon-btn" onClick={() => setSheet("menu")} aria-label="menu"><MoreIcon /></button>
          </>
        }
      />
      <TeamTotals teams={game.teams} totals={totals} target={BALOOT_TARGET} colors={TEAM_COLORS} dealer={dealer} onDealerTap={() => dealer !== null && setDealer(game, dealer === 0 ? 1 : 0)} />

      {finished && (
        <GameOver
          standings={finalOrder.map((i) => ({ name: game.teams[i], score: totals[i], color: TEAM_COLORS[i] }))}
          winnerCount={isTie ? 2 : 1}
          onShare={() => shareResult(game, lang)}
          onRematch={() => rematch(game)}
          onReopen={() => (winner !== null ? reopenGame(game) : unfinishGame(game.id))}
          reopenRemovesRound={winner !== null}
        />
      )}

      <ScoreTable
        columns={game.teams}
        colors={TEAM_COLORS}
        rows={rows}
        labels={labels}
        penaltyRows={game.rounds.map((r) => r.kind === "penalty")}
        onRowTap={finished ? undefined : (i) => setSheet({ row: i })}
      />

      {!finished && (
        <form className="controls" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <div className="control-label">{t("enterPoints")}</div>
          <div className="row gap">
            {[0, 1].map((i) => (
              <label key={i} className="num-field" style={{ ["--team" as string]: TEAM_COLORS[i] }}>
                <span>{game.teams[i]}</span>
                <input
                  ref={i === 0 ? firstInput : undefined}
                  inputMode="numeric"
                                    placeholder="0"
                  value={inputs[i]}
                  onChange={(e) => {
                    const next = [...inputs];
                    next[i] = cleanDigits(e.target.value);
                    setInputs(next);
                  }}
                />
              </label>
            ))}
          </div>
          <button type="submit" className="btn primary tall">{t("addScore")}</button>
        </form>
      )}

      <Sheet open={sheet === "menu"} onClose={close}>
        <div className="menu">
          {!finished && game.penalty > 0 && (
            <button className="menu-item" onClick={() => setSheet("penalty")}><FlagIcon /> {t("addPenalty")} ({game.penalty})</button>
          )}
          {!finished && game.rounds.length > 0 && (
            <button className="menu-item" onClick={() => setSheet("end")}><FlagIcon /> {t("endGame")}</button>
          )}
          <SoundMenuItem />
          <button className="menu-item danger" onClick={() => setSheet("delete")}><TrashIcon /> {t("deleteGame")}</button>
        </div>
      </Sheet>

      <Sheet open={sheet === "penalty"} onClose={close} title={`${t("whoPenalty")} (${game.penalty})`}>
        <div className="seg two">
          {([0, 1] as TeamIndex[]).map((i) => (
            <button key={i} className="seg-btn team on" style={{ ["--team" as string]: TEAM_COLORS[i] }}
              onClick={() => { addRound<BalootGame>(game.id, { kind: "penalty", team: i, points: game.penalty }); close(); }}>
              {game.teams[i]}
            </button>
          ))}
        </div>
        <p className="muted small center">{t("penaltyBalootHint")}</p>
      </Sheet>

      <Sheet open={sheet === "big"} onClose={() => { setPending(null); close(); }}>
        <p className="confirm-msg">{t("bigRoundQ", { a: pending?.[0] ?? 0, b: pending?.[1] ?? 0 })}</p>
        <div className="row gap">
          <button className="btn ghost grow" onClick={() => { setPending(null); close(); }}>{t("fixIt")}</button>
          <button className="btn primary grow" onClick={() => pending && save(pending)}>{t("yesSave")}</button>
        </div>
      </Sheet>

      <Sheet open={sheet === "buyer"} onClose={() => { setPending(null); close(); }} title={t("whoBought")}>
        <div className="seg two">
          {([0, 1] as TeamIndex[]).map((i) => (
            <button key={i} className="seg-btn team on" style={{ ["--team" as string]: TEAM_COLORS[i] }} onClick={() => saveWithBuyer(i)}>
              {game.teams[i]}
            </button>
          ))}
        </div>
        <p className="muted small center">{t("whoBoughtHint")}</p>
      </Sheet>

      <ConfirmSheet open={sheet === "undo"} onClose={close} onConfirm={() => removeRound(game.id, game.rounds.length - 1)} message={t("undoQ")} confirmLabel={t("undo")} cancelLabel={t("cancel")} />
      <ConfirmSheet open={sheet === "end"} onClose={close} onConfirm={() => finishGame(game.id)} message={t("endGameQ")} confirmLabel={t("endGame")} cancelLabel={t("cancel")} />
      <ConfirmSheet open={sheet === "delete"} onClose={close} danger onConfirm={() => { deleteGame(game.id); navigate({ name: "home" }, true); }} message={t("deleteGameQ")} confirmLabel={t("delete")} cancelLabel={t("cancel")} />
      <ConfirmSheet
        open={typeof sheet === "object" && sheet !== null}
        onClose={close}
        danger
        onConfirm={() => typeof sheet === "object" && sheet && removeRound(game.id, sheet.row)}
        message={typeof sheet === "object" && sheet ? `${t("round")}: ${rows[sheet.row].deltas.map(signed).join(" / ")}\n\n${t("deleteRoundQ")}` : ""}
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
      />
    </div>
  );
}
