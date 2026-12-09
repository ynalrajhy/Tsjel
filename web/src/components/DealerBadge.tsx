import { DealIcon } from "./Icons";
import { useT } from "../lib/useT";

/** Small tag on the card of whoever deals this round. Tap it to pass the deal along. */
export function DealerBadge({ onTap }: { onTap?: () => void }) {
  const { t } = useT();
  return (
    <button
      className="dealer-badge"
      onClick={(e) => {
        e.stopPropagation();
        onTap?.();
      }}
      disabled={!onTap}
      title={t("dealerHint")}
      aria-label={`${t("dealer")} · ${t("dealerHint")}`}
    >
      <DealIcon width={14} height={14} /> {t("dealer")}
    </button>
  );
}
