import { useState } from "react";
import { ConfirmSheet } from "./Sheet";
import { HistoryIcon, ShareIcon, TrophyIcon, UndoIcon } from "./Icons";
import { useT } from "../lib/useT";
import { navigate } from "../lib/router";

export interface Standing {
  name: string;
  score: number;
  color?: string;
}

/** The "game finished" card: winner, final scores, and what to do next. */
export function GameOver({
  standings, winnerCount, onShare, onRematch, onReopen, reopenRemovesRound = false,
}: {
  standings: Standing[]; // already sorted best → worst
  winnerCount: number; // how many share first place
  onShare: () => void;
  onRematch: () => void;
  onReopen: () => void;
  /** True when reopening deletes the last round (the game was won, not ended by hand): ask first. */
  reopenRemovesRound?: boolean;
}) {
  const { t } = useT();
  const [askReopen, setAskReopen] = useState(false);
  const winners = standings.slice(0, winnerCount);
  return (
    <section className="gameover">
      <div className="gameover-badge"><TrophyIcon width={30} height={30} /></div>
      <p className="muted small">{t("gameOver")}</p>
      <h2 className="gameover-title">
        {winnerCount > 1 ? t("tie") : t("wins", { name: winners[0]?.name ?? "" })}
      </h2>
      <ol className="standings">
        {standings.map((s, i) => (
          <li key={i} className={i < winnerCount ? "first" : ""}>
            <span className="place">{i < winnerCount ? 1 : Math.max(winnerCount, standings.findIndex((x) => x.score === s.score)) + 1}</span>
            <span className="name" style={s.color ? { color: s.color } : undefined}>{s.name}</span>
            <span className="score">{s.score}</span>
          </li>
        ))}
      </ol>
      <div className="gameover-actions">
        <button className="btn primary" onClick={onRematch}>{t("playAgain")}</button>
        <div className="row gap">
          <button className="btn ghost grow" onClick={onShare}><ShareIcon width={18} height={18} /> {t("share")}</button>
          <button className="btn ghost grow" onClick={() => navigate({ name: "home" })}><HistoryIcon width={18} height={18} /> {t("home")}</button>
        </div>
        <button className="link-btn" onClick={() => (reopenRemovesRound ? setAskReopen(true) : onReopen())}><UndoIcon width={16} height={16} /> {t("resume")}</button>
      </div>
      <ConfirmSheet open={askReopen} onClose={() => setAskReopen(false)} onConfirm={onReopen} message={t("reopenQ")} confirmLabel={t("resume")} cancelLabel={t("cancel")} />
    </section>
  );
}
