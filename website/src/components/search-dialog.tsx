"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { FileText, Search } from "lucide-react";
import type { NavCategory } from "@/lib/nav";

// Every typed word must appear somewhere in the title/category/group (cmdk's fuzzy match is too loose).
export function wordFilter(_value: string, search: string, keywords?: string[]) {
  const hay = (keywords ?? []).join(" ").toLowerCase();
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
  return terms.every((t) => hay.includes(t)) ? 1 : 0;
}

export default function SearchDialog({
  nav,
  open,
  onOpenChange,
}: {
  nav: NavCategory[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Search topics"
      filter={wordFilter}
      overlayClassName="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
      contentClassName="fixed top-[12vh] left-1/2 z-50 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-950"
    >
      <div className="flex items-center gap-2 border-b border-neutral-200 px-3 dark:border-neutral-800">
        <Search className="size-4 text-neutral-400" />
        <Command.Input
          placeholder="Search topics…"
          className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
        />
      </div>
      <Command.List className="max-h-[60vh] overflow-y-auto p-2">
        <Command.Empty className="py-8 text-center text-sm text-neutral-500">
          No topics found.
        </Command.Empty>
        {nav.map((cat) => (
          <Command.Group key={cat.slug} heading={cat.title}>
            {cat.items.map((item) => (
              <Command.Item
                key={item.url}
                value={item.url}
                keywords={[item.title, cat.title, item.group ?? ""]}
                onSelect={() => {
                  onOpenChange(false);
                  router.push(item.url);
                }}
                className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm"
              >
                <FileText className="size-4 shrink-0 text-neutral-400" />
                <span className="truncate">{item.title}</span>
                {item.group && (
                  <span className="ml-auto truncate text-xs text-neutral-500">{item.group}</span>
                )}
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>
    </Command.Dialog>
  );
}
