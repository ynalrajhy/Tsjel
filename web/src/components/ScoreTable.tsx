import { useEffect, useRef } from "react";
import type { ScoreRow } from "../games/types";
import { signed } from "../lib/format";
import { useT } from "../lib/useT";

/**
 * The round-by-round table. Each cell shows the running total big,
 * and what changed this round small. Tap a row to see/delete it.
 */
export function ScoreTable({
  columns, rows, labels, onRowTap, colors, penaltyRows, lowerIsBetter = false,
}: {
  columns: string[];
  rows: ScoreRow[];
  labels?: (string | null)[];
  onRowTap?: (index: number) => void;
  colors?: string[];
  penaltyRows?: boolean[];
  /** Hand: a lower score is better, so a minus is good news (green) and a plus is bad (red). */
  lowerIsBetter?: boolean;
}) {
  const { t } = useT();
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [rows.length]);

  const tight = columns.length > 3;
  return (
    <div className={`score-table ${tight ? "tight" : ""}`} style={{ ["--cols" as string]: columns.length }}>
      <div className="st-head">
        <span className="st-num">#</span>
        {columns.map((c, i) => (
          <span key={i} className="st-col-name" style={colors ? { color: colors[i] } : undefined}>{c}</span>
        ))}
      </div>
      <div className="st-body">
        {rows.length === 0 && (
          <div className="st-empty">
            <strong>{t("noRounds")}</strong>
            <span className="muted small">{t("noRoundsHint")}</span>
          </div>
        )}
        {rows.map((r, i) => (
          <button
            key={i}
            className={`st-row ${penaltyRows?.[i] ? "penalty" : ""} ${i === rows.length - 1 ? "latest" : ""}`}
            onClick={onRowTap ? () => onRowTap(i) : undefined}
            disabled={!onRowTap}
          >
            <span className="st-num">{penaltyRows?.[i] ? "!" : i + 1 - (penaltyRows ? penaltyRows.slice(0, i).filter(Boolean).length : 0)}</span>
            {r.totals.map((tot, c) => (
              <span key={c} className="st-cell">
                <span className="st-total">{tot}</span>
                <span className={`st-delta ${deltaTone(r.deltas[c], lowerIsBetter)}`}>
                  {r.deltas[c] === 0 ? "·" : signed(r.deltas[c])}
                </span>
              </span>
            ))}
            {labels?.[i] && <span className="st-label">{labels[i]}</span>}
          </button>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}

/** "good" (green), "bad" (red) or "zero" for one change in the table. */
function deltaTone(delta: number, lowerIsBetter: boolean): "good" | "bad" | "zero" {
  if (delta === 0) return "zero";
  return delta > 0 !== lowerIsBetter ? "good" : "bad";
}
