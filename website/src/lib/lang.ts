/** The site language, saved in localStorage and shared by every page and tab. */
export const LANGS = [
  { code: "en", label: "English", htmlLang: "en" },
  { code: "hinglish", label: "Hinglish", htmlLang: "hi-Latn" },
  { code: "hi", label: "हिन्दी", htmlLang: "hi" },
] as const;
export type Lang = (typeof LANGS)[number]["code"];
export type TranslatedLang = Exclude<Lang, "en">;

const KEY = "lang";
const EVENT = "langchange";
const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.code === v);

export function getLang(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    return isLang(v) ? v : "en";
  } catch {
    return "en";
  }
}

export function setLang(lang: Lang) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {}
  document.documentElement.lang = LANGS.find((l) => l.code === lang)!.htmlLang;
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeLang(cb: () => void) {
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}
