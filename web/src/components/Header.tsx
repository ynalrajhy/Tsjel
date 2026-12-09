import type { ReactNode } from "react";
import { BackIcon } from "./Icons";
import { goBack } from "../lib/router";
import { useT } from "../lib/useT";

export function Header({ title, subtitle, actions, onBack }: { title: string; subtitle?: string; actions?: ReactNode; onBack?: () => void }) {
  const { t } = useT();
  return (
    <header className="topbar">
      <button className="icon-btn" onClick={onBack ?? goBack} aria-label={t("back")}>
        <BackIcon />
      </button>
      <div className="topbar-title">
        <h1>{title}</h1>
        {subtitle && <span className="muted small">{subtitle}</span>}
      </div>
      <div className="topbar-actions">{actions}</div>
    </header>
  );
}
