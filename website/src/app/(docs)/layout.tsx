import DocsShell from "@/components/docs-shell";
import { getContent } from "@/lib/content";
import type { NavCategory } from "@/lib/nav";
import { site } from "@/lib/site";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const nav: NavCategory[] = getContent().categories.map((c) => ({
    slug: c.slug,
    title: c.title,
    items: c.docs.map((d) => ({ title: d.title, url: d.url, group: d.group })),
  }));
  return (
    <DocsShell nav={nav} siteName={site.name}>
      {children}
    </DocsShell>
  );
}
