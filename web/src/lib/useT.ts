import { useEffect } from "react";
import { useAppState } from "./store";
import { translate, type TKey } from "./i18n";

export function useT() {
  const { lang } = useAppState();
  const t = (key: TKey, params?: Record<string, string | number>) => translate(lang, key, params);
  return { t, lang };
}

/** Puts the right language and direction (RTL for Arabic) on the whole page. */
export function useDocumentLang() {
  const { lang } = useAppState();
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = lang === "ar" ? "تسجيل · قيد الجنجفة" : "Tsjel · Card game scores";
  }, [lang]);
}
