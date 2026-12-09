import { useRef } from "react";
import { useAppState } from "../lib/store";
import { downloadBackup, restoreBackup } from "../lib/backup";
import { toast } from "../components/Toast";
import { navigate } from "../lib/router";
import { useT } from "../lib/useT";
import { gameSummary } from "../lib/gameText";
import { formatDate } from "../lib/format";
import { Header } from "../components/Header";
import { TrophyIcon } from "../components/Icons";
import { playedRounds } from "../games/dealer";

export function History() {
  const { t, lang } = useT();
  const { games } = useAppState();
  const fileInput = useRef<HTMLInputElement>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const n = restoreBackup(await file.text());
    toast(n === null ? t("restoreBad") : n === 0 ? t("restoreNothing") : t("restored", { n }));
    if (fileInput.current) fileInput.current.value = "";
  };
  const done = games.filter((g) => g.finishedAt).sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0));

  return (
    <div className="page">
      <Header title={t("history")} />
      {done.length === 0 ? (
        <div className="empty-state">
          <TrophyIcon width={40} height={40} />
          <p>{t("noHistory")}</p>
        </div>
      ) : (
        <div className="history-list">
          {done.map((g) => {
            const s = gameSummary(g);
            const best = g.type === "hand" ? Math.min(...s.totals) : Math.max(...s.totals);
            return (
              <button key={g.id} className="history-item" onClick={() => navigate({ name: "game", id: g.id })}>
                <div className="resume-top">
                  <strong>{t(`game.${g.type}`)}</strong>
                  <span className="muted small">{formatDate(g.finishedAt ?? g.createdAt, lang)} · {t("roundsPlayed", { n: playedRounds(g) })}</span>
                </div>
                <div className="resume-scores">
                  {s.names.map((n, i) => (
                    <span key={i} className={s.totals[i] === best ? "win" : ""}>
                      {s.totals[i] === best && <TrophyIcon width={14} height={14} />} <span className="muted">{n}</span> <b>{s.totals[i]}</b>
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      )}
      <section className="backup">
        <p className="muted small center">{t("backupHint")}</p>
        <div className="row gap">
          <button className="btn ghost grow" onClick={downloadBackup} disabled={games.length === 0}>{t("backup")}</button>
          <button className="btn ghost grow" onClick={() => fileInput.current?.click()}>{t("restore")}</button>
        </div>
        <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      </section>
    </div>
  );
}
