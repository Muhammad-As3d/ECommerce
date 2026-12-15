// Two languages (ar / en), no library.
// Same idea as the backend's ar.json / en.json: every text on screen has a key, and each
// language file gives that key its words.
//
// The chosen language lives here, outside React (like the session in api/session.js),
// so React components AND plain modules (client.js, format.js…) can read it.
//
//   const { t, lang, setLang } = useI18n();   // inside a component
//   t("nav.orders")                            // → "الطلبات" or "Orders"
//   t("users.disabled", { name: "Ali" })       // {name} inside the text gets replaced
import { useSyncExternalStore } from "react";
import ar from "./ar";
import en from "./en";

const STORAGE_KEY = "nile.dashboard.lang"; // own key: the storefront keeps its own choice
const dictionaries = { ar, en };
const listeners = new Set();

export const LANGUAGES = [
  { code: "ar", label: "العربية" },
  { code: "en", label: "English" },
];

function readStoredLang() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored in dictionaries ? stored : "ar"; // Arabic is the default, as before
}

let lang = readStoredLang();

export const getLang = () => lang;
export const getDir = () => (lang === "ar" ? "rtl" : "ltr");

// Intl locale for prices / dates: Arabic digits in Arabic, Latin digits in English.
export const getLocale = () => (lang === "ar" ? "ar-EG" : "en-EG");

export function setLang(next) {
  if (!(next in dictionaries) || next === lang) return;
  lang = next;
  localStorage.setItem(STORAGE_KEY, next);
  applyToDocument();
  listeners.forEach((listener) => listener());
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// <html lang="en" dir="ltr"> — the browser flips the whole layout (the CSS uses
// inline-start / inline-end, so it follows the direction by itself).
function applyToDocument() {
  document.documentElement.lang = lang;
  document.documentElement.dir = getDir();
  document.title = translate("meta.title");
}

function lookup(dictionary, key) {
  return key.split(".").reduce((node, part) => node?.[part], dictionary);
}

function translate(key, vars) {
  // missing in English? fall back to Arabic, then to the key itself (easy to spot on screen)
  let text = lookup(dictionaries[lang], key) ?? lookup(dictionaries.ar, key) ?? key;
  if (vars && typeof text === "string") {
    text = text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? vars[name] : match));
  }
  return text;
}

export const t = translate;

// React hook: the component re-renders when the language changes.
export function useI18n() {
  const current = useSyncExternalStore(subscribe, getLang);
  return { lang: current, dir: current === "ar" ? "rtl" : "ltr", t: translate, setLang };
}

// Set <html lang dir> and the tab title once at startup. Must be the LAST line: the const arrow
// functions above (getDir…) do not exist yet while the module is still running higher up.
applyToDocument();
