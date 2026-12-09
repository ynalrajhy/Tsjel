import { useT } from "../lib/useT";
import { DealerBadge } from "./DealerBadge";

/** The two big team scores at the top of Kout and Baloot. */
export function TeamTotals({
  teams, totals, target, colors, dealer, onDealerTap,
}: {
  teams: [string, string]; totals: [number, number]; target: number | null; colors: [string, string];
  dealer?: number | null; onDealerTap?: () => void;
}) {
  const { t } = useT();
  const lead = totals[0] === totals[1] ? -1 : totals[0] > totals[1] ? 0 : 1;
  return (
    <div className="team-totals">
      {[0, 1].map((i) => (
        <div key={i} className={`tt-card ${lead === i ? "leading" : ""}`} style={{ ["--team" as string]: colors[i] }}>
          {dealer === i && <DealerBadge onTap={onDealerTap} />}
          <span className="tt-name">{teams[i]}</span>
          <span className="tt-score">{totals[i]}</span>
          {target !== null ? (
            <>
              <div className="tt-bar"><div style={{ inlineSize: `${Math.min(100, Math.max(0, (totals[i] / target) * 100))}%` }} /></div>
              <span className="tt-meta">{totals[i] >= target ? "✓" : t("toWin", { n: target - totals[i] })}</span>
            </>
          ) : (
            <span className="tt-meta">{lead === i ? t("leader") : " "}</span>
          )}
        </div>
      ))}
    </div>
  );
}
