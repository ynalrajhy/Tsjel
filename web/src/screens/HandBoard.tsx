import { useEffect, useMemo, useState } from "react";
import type { HandGame, HandRound, HandType } from "../games/types";
import { HAND_TYPE_ORDER, HAND_TYPES, handIsOver, handPlayedRounds, handRanking, handRoundDeltas, handRows, handTotals } from "../games/hand";
import { Header } from "../components/Header";
import { ScoreTable } from "../components/ScoreTable";
import { GameOver } from "../components/GameOver";
import { ConfirmSheet, Sheet } from "../components/Sheet";
import { FlagIcon, MoreIcon, PlusIcon, TrashIcon, UndoIcon } from "../components/Icons";
import { useT } from "../lib/useT";
import { PLAYER_COLORS } from "../lib/colors";
import { addRound, finishGame, reopenGame, rematch, removeRound, shareResult, setDealer, unfinishGame } from "../lib/gameActions";
import { deleteGame } from "../lib/store";
import { navigate } from "../lib/router";
import { cleanDigits, parseDigits, signed } from "../lib/format";
import { currentDealer } from "../games/dealer";
import { useCelebrate } from "../lib/useCelebrate";
import { SoundMenuItem } from "../components/SoundMenuItem";
import { DealerBadge } from "../components/DealerBadge";

export function HandBoard({ game }: { game: HandGame }) {
  const { t, lang } = useT();
  const [sheet, setSheet] = useState<null | "round" | "penalty" | "menu" | "undo" | "end" | "delete" | { row: number }>(null);
  const close = () => setSheet(null);

  const rows = useMemo(() => handRows(game), [game]);
  const totals = handTotals(game);
  const played = handPlayedRounds(game);
  const over = handIsOver(game);
  const finished = !!game.finishedAt;
  useCelebrate(finished);
  const dealer = finished ? null : currentDealer(game);

  useEffect(() => {
    if (over && !finished) finishGame(game.id);
  }, [over, finished, game.id]);

  const ranking = handRanking(game);
  const best = Math.min(...totals);
  const labels = game.rounds.map((r) =>
    r.kind === "penalty"
      ? `${t("addPenalty")} · ${game.players[r.player]}`
      : r.kind === "none"
        ? t("nobodyFinished")
        : `${game.players[r.winner]} · ${t(`hand.${r.handType}`)}`,
  );
  const leader = game.rounds.length > 0 ? ranking[0] : -1;

  return (
    <div className="board">
      <Header
        title={t("game.hand")}
        subtitle={t("roundOf", { n: Math.min(played + (finished ? 0 : 1), game.totalRounds), total: game.totalRounds })}
        actions={
          <>
            {!finished && game.rounds.length > 0 && (
              <button className="icon-btn" onClick={() => setSheet("undo")} aria-label={t("undo")}><UndoIcon /></button>
            )}
            <button className="icon-btn" onClick={() => setSheet("menu")} aria-label="menu"><MoreIcon /></button>
          </>
        }
      />

      <div className="round-dots" aria-hidden>
        {Array.from({ length: game.totalRounds }, (_, i) => (
          <span key={i} className={i < played ? "done" : i === played ? "now" : ""} />
        ))}
      </div>

      <div className="player-totals" style={{ ["--cols" as string]: game.players.length <= 4 ? game.players.length : 3 }}>
        {game.players.map((p, i) => (
          <div key={i} className={`pt-card ${leader === i ? "leading" : ""}`} style={{ ["--team" as string]: PLAYER_COLORS[i] }}>
            {dealer === i && <DealerBadge onTap={() => setDealer(game, (i + 1) % game.players.length)} />}
            <span className="pt-name">{p}</span>
            <span className="pt-score">{totals[i]}</span>
          </div>
        ))}
      </div>

      {finished && (
        <GameOver
          standings={ranking.map((i) => ({ name: game.players[i], score: totals[i], color: PLAYER_COLORS[i] }))}
          winnerCount={totals.filter((x) => x === best).length}
          onShare={() => shareResult(game, lang)}
          onRematch={() => rematch(game)}
          onReopen={() => (over ? reopenGame(game) : unfinishGame(game.id))}
          reopenRemovesRound={over}
        />
      )}

      <ScoreTable
        columns={game.players}
        colors={PLAYER_COLORS}
        rows={rows}
        labels={labels}
        penaltyRows={game.rounds.map((r) => r.kind === "penalty")}
        lowerIsBetter
        onRowTap={finished ? undefined : (i) => setSheet({ row: i })}
      />

      {!finished && (
        <div className="controls">
          <button className="btn primary tall" onClick={() => setSheet("round")}>
            <PlusIcon width={20} height={20} /> {t("newRound")}
          </button>
        </div>
      )}

      {sheet === "round" && (
        <HandRoundSheet game={game} onClose={close} onSave={(r) => { addRound<HandGame>(game.id, r); close(); }} />
      )}

      <Sheet open={sheet === "menu"} onClose={close}>
        <div className="menu">
          {!finished && game.penalty > 0 && (
            <button className="menu-item" onClick={() => setSheet("penalty")}><FlagIcon /> {t("addPenalty")} (+{game.penalty})</button>
          )}
          {!finished && game.rounds.length > 0 && (
            <button className="menu-item" onClick={() => setSheet("end")}><FlagIcon /> {t("endGame")}</button>
          )}
          <SoundMenuItem />
          <button className="menu-item danger" onClick={() => setSheet("delete")}><TrashIcon /> {t("deleteGame")}</button>
        </div>
      </Sheet>

      <Sheet open={sheet === "penalty"} onClose={close} title={`${t("whoPenalty")} (+${game.penalty})`}>
        <div className="chips wrap">
          {game.players.map((p, i) => (
            <button key={i} className="chip player" style={{ ["--team" as string]: PLAYER_COLORS[i] }}
              onClick={() => { addRound<HandGame>(game.id, { kind: "penalty", player: i, points: game.penalty }); close(); }}>
              {p}
            </button>
          ))}
        </div>
        <p className="muted small center">{t("penaltyHandHint")}</p>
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

/** The "new round" panel: who finished, what kind of hand, who laid down, whose discard. */
function HandRoundSheet({ game, onClose, onSave }: { game: HandGame; onClose: () => void; onSave: (r: HandRound) => void }) {
  const { t } = useT();
  const n = game.players.length;
  const [winner, setWinner] = useState<number | "none" | null>(null);
  const [type, setType] = useState<HandType | null>(null);
  const [nzol, setNzol] = useState<string[]>(Array(n).fill(""));
  const [fromWho, setFromWho] = useState<number | null>(null);

  const round: HandRound | null =
    winner === "none"
      ? { kind: "none" }
      : winner !== null && type
        ? {
            kind: "hand",
            winner,
            handType: type,
            nzol: nzol.map((v, i) => (i === winner || v.trim() === "" ? null : parseDigits(v))),
            fromWho: fromWho !== null && fromWho !== winner ? fromWho : null,
          }
        : null;
  const preview = round ? handRoundDeltas(round, n) : null;

  return (
    <Sheet open onClose={onClose} title={t("newRound")}>
      <div className="control-label">{t("whoWon")}</div>
      <div className="chips wrap">
        {game.players.map((p, i) => (
          <button key={i} className={`chip player ${winner === i ? "on" : ""}`} style={{ ["--team" as string]: PLAYER_COLORS[i] }} onClick={() => setWinner(i)}>
            {p}
          </button>
        ))}
        <button className={`chip ${winner === "none" ? "on" : ""}`} onClick={() => setWinner("none")}>{t("nobody")}</button>
      </div>

      {typeof winner === "number" && (
        <>
          <div className="control-label">{t("handType")}</div>
          <div className="hand-types">
            {HAND_TYPE_ORDER.map((h) => (
              <button key={h} className={`chip hand-type ${type === h ? "on" : ""}`} onClick={() => setType(h)}>
                <span>{t(`hand.${h}`)}</span>
                <small>{HAND_TYPES[h].winner} / +{HAND_TYPES[h].others}</small>
              </button>
            ))}
          </div>

          <div className="control-label">{t("nzol")} <span className="muted small">×{type ? HAND_TYPES[type].nzolMultiplier : "?"}</span></div>
          <p className="muted small">{t("nzolHint")}</p>
          <div className="nzol-grid">
            {game.players.map((p, i) =>
              i === winner ? null : (
                <label key={i} className="num-field small" style={{ ["--team" as string]: PLAYER_COLORS[i] }}>
                  <span>{p}</span>
                  <input
                    inputMode="numeric"
                    placeholder="—"
                    value={nzol[i]}
                    onChange={(e) => {
                      const next = [...nzol];
                      next[i] = cleanDigits(e.target.value);
                      setNzol(next);
                    }}
                  />
                </label>
              ),
            )}
          </div>

          <div className="control-label">{t("fromWho")}</div>
          <p className="muted small">{t("fromWhoHint")}</p>
          <div className="chips wrap">
            {game.players.map((p, i) =>
              i === winner ? null : (
                <button key={i} className={`chip player ${fromWho === i ? "on" : ""}`} style={{ ["--team" as string]: PLAYER_COLORS[i] }} onClick={() => setFromWho(fromWho === i ? null : i)}>
                  {p}
                </button>
              ),
            )}
            <button className={`chip ${fromWho === null ? "on" : ""}`} onClick={() => setFromWho(null)}>{t("nobody")}</button>
          </div>
        </>
      )}

      {preview && (
        <div className="preview">
          <div className="control-label">{t("preview")}</div>
          <div className="preview-grid">
            {game.players.map((p, i) => (
              <div key={i} className="preview-cell">
                <span className="muted small">{p}</span>
                <strong className={preview[i] < 0 ? "good" : preview[i] > 0 ? "bad" : ""}>{signed(preview[i])}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      <button className="btn primary tall sheet-save" disabled={!round} onClick={() => round && onSave(round)}>
        {t("save")}
      </button>
    </Sheet>
  );
}
