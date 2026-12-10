"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronRight, Cpu } from "lucide-react";
import type { NavCategory } from "@/lib/nav";

function CategorySection({
  cat,
  pathname,
  onNavigate,
}: {
  cat: NavCategory;
  pathname: string;
  onNavigate?: () => void;
}) {
  const isActive = cat.items.some((i) => i.url === pathname);
  // A manual toggle only applies to the page it was made on; navigating re-derives from the route.
  const [toggled, setToggled] = useState<{ path: string; open: boolean } | null>(null);
  const open = toggled?.path === pathname ? toggled.open : isActive;

  return (
    <li>
      <button
        type="button"
        onClick={() => setToggled({ path: pathname, open: !open })}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm font-medium text-neutral-800 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900"
      >
        <span>{cat.title}</span>
        <ChevronRight
          className={`size-4 shrink-0 text-neutral-400 transition-transform duration-300 ${open ? "rotate-90" : ""}`}
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
        inert={!open}
      >
        <ul className="overflow-hidden">
          {cat.items.map((item, i) => {
            const showGroup = item.group && item.group !== cat.items[i - 1]?.group;
            const active = item.url === pathname;
            return (
              <li key={item.url}>
                {showGroup && (
                  <p className="mt-2 mb-0.5 ml-4 px-2 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                    {item.group}
                  </p>
                )}
                <Link
                  href={item.url}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`ml-3 block border-l py-1 pr-2 pl-3 text-sm transition-colors ${
                    active
                      ? "border-accent font-medium text-accent dark:border-accent-soft dark:text-accent-soft"
                      : "border-neutral-200 text-neutral-600 hover:border-neutral-400 hover:text-neutral-900 dark:border-neutral-800 dark:text-neutral-400 dark:hover:border-neutral-600 dark:hover:text-neutral-100"
                  }`}
                >
                  {item.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

export default function Sidebar({
  nav,
  siteName,
  onNavigate,
}: {
  nav: NavCategory[];
  siteName: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <Link
        href="/"
        onClick={onNavigate}
        className="flex h-14 shrink-0 items-center gap-2 border-b border-neutral-200 px-4 text-sm font-semibold dark:border-neutral-800"
      >
        <Cpu className="size-5 text-accent dark:text-accent-soft" />
        <span className="truncate">{siteName}</span>
      </Link>
      <nav aria-label="Topics" className="flex-1 overflow-y-auto px-2 py-3">
        <ul className="space-y-0.5">
          {nav.map((cat) => (
            <CategorySection key={cat.slug} cat={cat} pathname={pathname} onNavigate={onNavigate} />
          ))}
        </ul>
      </nav>
    </div>
  );
}
