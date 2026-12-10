"use client";

import { useSyncExternalStore } from "react";

export type Lang = "en" | "es";
/** English first, Spanish second. */
export type Text = readonly [en: string, es: string];

const KEY = "lang";
const listeners = new Set<() => void>();
let current: Lang | null = null;

function read(): Lang {
  if (current) return current;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // Storage blocked: fall back to the browser's language.
  }
  current = saved === "en" || saved === "es" ? saved : navigator.language.startsWith("es") ? "es" : "en";
  document.documentElement.lang = current;
  return current;
}

export function setLang(lang: Lang) {
  current = lang;
  document.documentElement.lang = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // Storage blocked: the choice lasts until the page is closed.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export const useLang = () => useSyncExternalStore<Lang>(subscribe, read, () => "en");

/** const t = useT();  t("Hello", "Hola") */
export function useT() {
  const lang = useLang();
  return (en: string, es: string) => (lang === "es" ? es : en);
}
