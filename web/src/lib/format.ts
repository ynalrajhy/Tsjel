export function signed(n: number): string {
  if (n > 0) return `+${n}`;
  if (n < 0) return `−${Math.abs(n)}`;
  return "0";
}

export function formatDate(ts: number, lang: string): string {
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-KW-u-nu-latn" : "en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(ts);
}

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/**
 * Keep only digits from what the player typed, turning Arabic (٠-٩) and Persian (۰-۹)
 * digits into 0-9. Phones with an Arabic keyboard type ٢٥, and that must count as 25.
 */
export function cleanDigits(s: string, maxLength = 4): string {
  return s
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[^0-9]/g, "")
    .slice(0, maxLength);
}

/** Number from a typed value (any digits); empty or invalid = 0. */
export function parseDigits(s: string): number {
  const n = parseInt(cleanDigits(s, 9), 10);
  return Number.isFinite(n) ? n : 0;
}
