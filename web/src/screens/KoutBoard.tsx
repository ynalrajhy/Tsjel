import { useEffect, useMemo, useState } from "react";
import type { KoutBid, KoutGame, TeamIndex } from "../games/types";
import { KOUT_BIDS, koutBidPoints, koutRows, koutTotals, koutWinner } from "../games/kout";
import { Header } from "../components/Header";
import { ScoreTable } from "../components/ScoreTable";
import { TeamTotals } from "../components/TeamTotals";
import { GameOver } from "../components/GameOver";
import { ConfirmSheet, Sheet } from "../components/Sheet";
import { FlagIcon, MoreIcon, TrashIcon, UndoIcon } from "../components/Icons";
import { useT } from "../lib/useT";
import { TEAM_COLORS } from "../lib/colors";
import { addRound, finishGame, reopenGame, rematch, removeRound, shareResult, setDealer, unfinishGame } from "../lib/gameActions";
import { deleteGame } from "../lib/store";
import { navigate } from "../lib/router";
import { signed } from "../lib/format";
import { currentDealer } from "../games/dealer";
import { useCelebrate } from "../lib/useCelebrate";
import { SoundMenuItem } from "../components/SoundMenuItem";

export function KoutBoard({ game }: { game: KoutGame }) {
  const { t, lang } = useT();
  const [team, setTeam] = useState<TeamIndex | null>(null);
  const [bid, setBid] = useState<KoutBid | null>(null);
  const [sheet, setSheet] = useState<null | "penalty" | "menu" | "undo" | "end" | "delete" | { row: number }>(null);
  const close = () => setSheet(null);

  const rows = useMemo(() => koutRows(game), [game]);
  const totals = koutTotals(game);
  const winner = koutWinner(game);
  const finished = !!game.finishedAt;
  useCelebrate(finished);
  const dealer = finished ? null : currentDealer(game);

  // Reaching the target ends the game automatically.
  useEffect(() => {
    if (winner !== null && !finished) finishGame(game.id);
  }, [winner, finished, game.id]);

  const bidLabel = (b: KoutBid) => (b === "M" ? t("malzoom") : b);
  const labels = game.rounds.map((r) =>
    r.kind === "penalty"
      ? `${t("addPenalty")} · ${game.teams[r.team]}`
      : t(r.made ? "bidMade" : "bidFailed", { team: game.teams[r.team], bid: bidLabel(r.bid) }),
  );

  const record = (made: boolean) => {
    if (team === null || bid === null) return;
    addRound<KoutGame>(game.id, { kind: "bid", team, bid, made });
    setTeam(null);
    setBid(null);
  };

  const pts = bid ? koutBidPoints(bid) : null;
  const other = team === null ? null : team === 0 ? 1 : 0;
  // The rules can pick a winner the scores alone don't show (Baloot tie: the buyer wins).
  const first = winner ?? (totals[0] >= totals[1] ? 0 : 1);
  const finalOrder = [first, first === 0 ? 1 : 0];
  const isTie = winner === null && totals[0] === totals[1];

  return (
    <div className="board">
      <Header
        title={t("game.kout")}
        subtitle={game.target ? `${t("target")}: ${game.target}` : t("noLimit")}
        actions={
          <>
            {!finished && game.rounds.length > 0 && (
              <button className="icon-btn" onClick={() => setSheet("undo")} aria-label={t("undo")}><UndoIcon /></button>
            )}
            <button className="icon-btn" onClick={() => setSheet("menu")} aria-label="menu"><MoreIcon /></button>
          </>
        }
      />
      <TeamTotals teams={game.teams} totals={totals} target={game.target} colors={TEAM_COLORS} dealer={dealer} onDealerTap={() => dealer !== null && setDealer(game, dealer === 0 ? 1 : 0)} />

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
        <div className="controls">
          <div className="control-label">{t("whoBid")}</div>
          <div className="seg two">
            {([0, 1] as TeamIndex[]).map((i) => (
              <button key={i} className={`seg-btn team ${team === i ? "on" : ""}`} style={{ ["--team" as string]: TEAM_COLORS[i] }} onClick={() => setTeam(team === i ? null : i)}>
                {game.teams[i]}
              </button>
            ))}
          </div>
          <div className="control-label">{t("bid")}</div>
          <div className="bids">
            {KOUT_BIDS.map((b) => (
              <button key={b} className={`chip bid ${bid === b ? "on" : ""} ${b === "M" ? "small-text" : ""}`} onClick={() => setBid(bid === b ? null : b)}>
                {bidLabel(b)}
              </button>
            ))}
          </div>
          <div className="row gap">
            <button className="btn success grow tall" disabled={team === null || !pts} onClick={() => record(true)}>
              <span>{t("made")}</span>
              {team !== null && pts && <small>{signed(pts.made)} {game.teams[team]}</small>}
            </button>
            <button className="btn danger grow tall" disabled={team === null || !pts} onClick={() => record(false)}>
              <span>{t("failed")}</span>
              {other !== null && pts && <small>{signed(pts.failed)} {game.teams[other]}</small>}
            </button>
          </div>
        </div>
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

      <Sheet open={sheet === "penalty"} onClose={close} title={`${t("whoPenalty")} (−${game.penalty})`}>
        <div className="seg two">
          {([0, 1] as TeamIndex[]).map((i) => (
            <button key={i} className="seg-btn team on" style={{ ["--team" as string]: TEAM_COLORS[i] }}
              onClick={() => { addRound<KoutGame>(game.id, { kind: "penalty", team: i, points: game.penalty }); close(); }}>
              {game.teams[i]}
            </button>
          ))}
        </div>
        <p className="muted small center">{t("penaltyKoutHint")}</p>
      </Sheet>

      <ConfirmSheet open={sheet === "undo"} onClose={close} onConfirm={() => removeRound(game.id, game.rounds.length - 1)} message={t("undoQ")} confirmLabel={t("undo")} cancelLabel={t("cancel")} />
      <ConfirmSheet open={sheet === "end"} onClose={close} onConfirm={() => finishGame(game.id)} message={t("endGameQ")} confirmLabel={t("endGame")} cancelLabel={t("cancel")} />
      <ConfirmSheet open={sheet === "delete"} onClose={close} danger onConfirm={() => { deleteGame(game.id); navigate({ name: "home" }, true); }} message={t("deleteGameQ")} confirmLabel={t("delete")} cancelLabel={t("cancel")} />
      <ConfirmSheet
        open={typeof sheet === "object" && sheet !== null}
        onClose={close}
        danger
        onConfirm={() => typeof sheet === "object" && sheet && removeRound(game.id, sheet.row)}
        message={typeof sheet === "object" && sheet ? `${labels[sheet.row]}\n\n${t("deleteRoundQ")}` : ""}
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
      />
    </div>
  );
}
