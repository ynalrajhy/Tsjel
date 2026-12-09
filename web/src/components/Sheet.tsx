import { useEffect, type ReactNode } from "react";
import { XIcon } from "./Icons";

/** A panel that slides up from the bottom of the screen (easy to reach with a thumb). */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        {title && (
          <div className="sheet-head">
            <h2>{title}</h2>
            <button className="icon-btn" onClick={onClose} aria-label="close">
              <XIcon />
            </button>
          </div>
        )}
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmSheet({
  open, onClose, onConfirm, message, confirmLabel, cancelLabel, danger,
}: {
  open: boolean; onClose: () => void; onConfirm: () => void; message: string; confirmLabel: string; cancelLabel: string; danger?: boolean;
}) {
  return (
    <Sheet open={open} onClose={onClose}>
      <p className="confirm-msg">{message}</p>
      <div className="row gap">
        <button className="btn ghost grow" onClick={onClose}>{cancelLabel}</button>
        <button className={`btn grow ${danger ? "danger" : "primary"}`} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
      </div>
    </Sheet>
  );
}
