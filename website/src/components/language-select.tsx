"use client";

import { useSyncExternalStore } from "react";
import { Languages } from "lucide-react";
import { LANGS, getLang, setLang, subscribeLang, type Lang } from "@/lib/lang";

export function useLang() {
  return useSyncExternalStore(subscribeLang, getLang, () => "en" as Lang);
}

export default function LanguageSelect() {
  const lang = useLang();
  return (
    <label className="relative flex items-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100">
      <Languages className="pointer-events-none absolute left-2 size-4" aria-hidden />
      <span className="sr-only">Language</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        className="h-9 cursor-pointer appearance-none bg-transparent pr-2 pl-8 text-sm outline-none"
      >
        {LANGS.map((l) => (
          <option key={l.code} value={l.code} className="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Shows the child for the chosen language; falls back to English when a page has no translation. */
export function LangSwitch(props: { en: React.ReactNode } & Partial<Record<Lang, React.ReactNode>>) {
  const lang = useLang();
  return <>{props[lang] ?? props.en}</>;
}
