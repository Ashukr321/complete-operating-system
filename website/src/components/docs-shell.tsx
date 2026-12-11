"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { PanelLeft, Search, X } from "lucide-react";
import type { NavCategory } from "@/lib/nav";
import Sidebar from "./sidebar";
import SearchDialog from "./search-dialog";
import ThemeToggle from "./theme-toggle";
import LanguageSelect from "./language-select";

const noopSubscribe = () => () => {};
const modKey = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl");

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

export default function DocsShell({
  nav,
  siteName,
  children,
}: {
  nav: NavCategory[];
  siteName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [desktopOpen, setDesktopOpen] = useState(true);
  // The drawer is open only on the page it was opened on, so picking a topic closes it.
  const [drawerAt, setDrawerAt] = useState<string | null>(null);
  const drawerOpen = drawerAt === pathname;
  const [searchOpen, setSearchOpen] = useState(false);
  const mod = useSyncExternalStore(noopSubscribe, modKey, () => "Ctrl");

  const toggleSidebar = useCallback(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) setDesktopOpen((o) => !o);
    else setDrawerAt((at) => (at === pathname ? null : pathname));
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.code === "KeyK") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (mod && e.code === "KeyB") {
        e.preventDefault();
        toggleSidebar();
      } else if (e.code === "Slash" && !mod && !e.altKey && !isTyping(e.target)) {
        e.preventDefault();
        if (e.shiftKey) toggleSidebar();
        else setSearchOpen(true);
      } else if (e.key === "Escape") {
        setDrawerAt(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);

  const closeDrawer = () => setDrawerAt(null);

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar: width animates; the inner wrapper keeps its width so nothing reflows. */}
      <aside
        aria-label="Sidebar"
        className={`sticky top-0 hidden h-screen shrink-0 overflow-hidden border-neutral-200 transition-[width,visibility] duration-300 ease-in-out lg:block dark:border-neutral-800 ${
          desktopOpen ? "w-64 border-r" : "invisible w-0"
        }`}
      >
        <div className="h-full w-64">
          <Sidebar nav={nav} siteName={siteName} />
        </div>
      </aside>

      {/* Mobile drawer */}
      <div className="lg:hidden" inert={!drawerOpen}>
        <div
          onClick={closeDrawer}
          aria-hidden
          className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Topics"
          className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-neutral-200 bg-white transition-transform duration-300 ease-in-out dark:border-neutral-800 dark:bg-neutral-950 ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close sidebar"
            className="absolute top-3 right-3 rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="size-4" />
          </button>
          <Sidebar nav={nav} siteName={siteName} onNavigate={closeDrawer} />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-neutral-200 bg-white/80 px-3 backdrop-blur sm:px-4 dark:border-neutral-800 dark:bg-neutral-950/80">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            title={`Toggle sidebar (${mod}+B)`}
            className="rounded-md p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
          >
            <PanelLeft className="size-4" />
          </button>
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-full max-w-xs items-center gap-2 rounded-md border border-neutral-200 px-3 text-sm text-neutral-500 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700"
          >
            <Search className="size-4 shrink-0" />
            <span className="flex-1 truncate text-left">Search topics…</span>
            <kbd className="hidden rounded border border-neutral-200 px-1.5 font-mono text-[11px] sm:inline dark:border-neutral-700">
              {mod} K
            </kbd>
          </button>
          <LanguageSelect />
          <ThemeToggle />
        </header>
        <main className="flex-1">{children}</main>
      </div>

      <SearchDialog nav={nav} open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
