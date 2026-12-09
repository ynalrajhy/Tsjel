import { useEffect, useState } from "react";
import type { GameType } from "../games/types";
import { useAppState, setLang } from "../lib/store";
import { navigate } from "../lib/router";
import { useT } from "../lib/useT";
import { gameSummary } from "../lib/gameText";
import { formatDate } from "../lib/format";
import { Club, Diamond, ForwardIcon, GlobeIcon, Heart, HistoryIcon, Spade } from "../components/Icons";

const GAMES: { type: GameType; Suit: typeof Spade; tone: string }[] = [
  { type: "kout", Suit: Spade, tone: "ink" },
  { type: "baloot", Suit: Heart, tone: "red" },
  { type: "hand", Suit: Diamond, tone: "gold" },
];

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
}

export function Home() {
  const { t, lang } = useT();
  const { games } = useAppState();
  const open = games.filter((g) => !g.finishedAt);
  const finishedCount = games.length - open.length;

  // "Add to home screen" button (Android/desktop Chrome offer this event).
  const [installEvt, setInstallEvt] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const h = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  return (
    <div className="page home">
      <header className="hero">
        <div className="hero-suits" aria-hidden>
          <Spade /><Heart /><Club /><Diamond />
        </div>
        <h1 className="brand">{t("appName")}</h1>
        <p className="tagline">{t("tagline")}</p>
        <button className="lang-btn" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>
          <GlobeIcon width={16} height={16} /> {t("language")}
        </button>
      </header>

      {open.length > 0 && (
        <section className="home-section">
          <h2 className="section-title">{t("continueGames")}</h2>
          <div className="resume-list">
            {open.slice(0, 4).map((g) => {
              const s = gameSummary(g);
              return (
                <button key={g.id} className="resume-card" onClick={() => navigate({ name: "game", id: g.id })}>
                  <div className="resume-top">
                    <strong>{t(`game.${g.type}`)}</strong>
                    <span className="muted small">{formatDate(g.createdAt, lang)}</span>
                  </div>
                  <div className="resume-scores">
                    {s.names.map((n, i) => (
                      <span key={i}><span className="muted">{n}</span> <b>{s.totals[i]}</b></span>
                    ))}
                  </div>
                  <span className="resume-go">{t("continue")} <ForwardIcon width={16} height={16} /></span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="home-section">
        <h2 className="section-title">{t("chooseGame")}</h2>
        <div className="game-cards">
          {GAMES.map(({ type, Suit, tone }) => (
            <button key={type} className={`game-card tone-${tone}`} onClick={() => navigate({ name: "setup", type })}>
              <span className="gc-corner top"><Suit /></span>
              <span className="gc-name">{t(`game.${type}`)}</span>
              <span className="gc-desc">{t(`game.${type}.desc`)}</span>
              <span className="gc-corner bottom"><Suit /></span>
            </button>
          ))}
        </div>
      </section>

      <footer className="home-footer">
        <button className="btn ghost" onClick={() => navigate({ name: "history" })}>
          <HistoryIcon width={18} height={18} /> {t("history")} {finishedCount > 0 && <span className="badge">{finishedCount}</span>}
        </button>
        {installEvt && (
          <button className="btn ghost" onClick={() => installEvt.prompt().finally(() => setInstallEvt(null))}>
            {t("install")}
          </button>
        )}
      </footer>
    </div>
  );
}
