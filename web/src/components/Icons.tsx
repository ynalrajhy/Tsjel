import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

/** Arrows are drawn for left-to-right and get the class "dir-icon", which mirrors them in Arabic. */
export const BackIcon = (p: P) => (
  <svg {...base} className="dir-icon" {...p}><path d="M15 18l-6-6 6-6" /></svg>
);
export const ForwardIcon = (p: P) => (
  <svg {...base} className="dir-icon" {...p}><path d="M9 18l6-6-6-6" /></svg>
);
export const UndoIcon = (p: P) => (
  <svg {...base} className="dir-icon" {...p}><path d="M9 14L4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 010 11H11" /></svg>
);
export const TrashIcon = (p: P) => (
  <svg {...base} {...p}><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /></svg>
);
export const ShareIcon = (p: P) => (
  <svg {...base} {...p}><path d="M12 3v13" /><path d="M7 8l5-5 5 5" /><path d="M5 14v5a2 2 0 002 2h10a2 2 0 002-2v-5" /></svg>
);
export const FlagIcon = (p: P) => (
  <svg {...base} {...p}><path d="M5 21V4" /><path d="M5 4h11l-2 4 2 4H5" /></svg>
);
export const PlusIcon = (p: P) => (
  <svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>
);
export const HistoryIcon = (p: P) => (
  <svg {...base} {...p}><path d="M3 12a9 9 0 103-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></svg>
);
export const GlobeIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" /></svg>
);
export const MoreIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="12" cy="5" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="12" cy="19" r="1.2" /></svg>
);
export const CheckIcon = (p: P) => (
  <svg {...base} {...p}><path d="M5 12l5 5 9-10" /></svg>
);
export const XIcon = (p: P) => (
  <svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const TrophyIcon = (p: P) => (
  <svg {...base} {...p}><path d="M8 4h8v5a4 4 0 01-8 0V4z" /><path d="M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4" /><path d="M12 13v4M8 21h8M9 17h6" /></svg>
);

/* Card suits, filled */
const suit = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true };
export const Spade = (p: P) => (
  <svg {...suit} {...p}><path d="M12 2C9 6 4 9 4 13.5A4 4 0 0011 16l-1.5 5h5L13 16a4 4 0 007-2.5C20 9 15 6 12 2z" /></svg>
);
export const Heart = (p: P) => (
  <svg {...suit} {...p}><path d="M12 21C5 15.5 2 12.4 2 8.5A4.5 4.5 0 0112 6a4.5 4.5 0 0110 2.5c0 3.9-3 7-10 12.5z" /></svg>
);
export const Diamond = (p: P) => (
  <svg {...suit} {...p}><path d="M12 2l7 10-7 10-7-10z" /></svg>
);
export const Club = (p: P) => (
  <svg {...suit} {...p}><circle cx="12" cy="7" r="4" /><circle cx="7" cy="13" r="4" /><circle cx="17" cy="13" r="4" /><path d="M11 13h2l1.5 8h-5z" /></svg>
);
/** Two fanned cards: marks who is dealing. */
export const DealIcon = (p: P) => (
  <svg {...base} strokeWidth={1.8} {...p}><rect x="4" y="6" width="10" height="14" rx="2" transform="rotate(-12 9 13)" /><rect x="10" y="4" width="10" height="14" rx="2" transform="rotate(10 15 11)" /></svg>
);
export const SoundIcon = (p: P) => (
  <svg {...base} {...p}><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16.5 8.5a5 5 0 010 7" /></svg>
);
export const MuteIcon = (p: P) => (
  <svg {...base} {...p}><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9l5 6M22 9l-5 6" /></svg>
);
