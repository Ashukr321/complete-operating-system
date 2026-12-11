import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Markdown from "@/components/markdown";
import { LangSwitch } from "@/components/language-select";
import { getContent, getDoc } from "@/lib/content";
import { site } from "@/lib/site";

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string[] }> };

export function generateStaticParams() {
  return getContent().docs.map((d) => ({ slug: d.slug.split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = getDoc((await params).slug);
  if (!doc) return {};
  const title = doc.title === doc.categoryTitle ? doc.title : `${doc.title} — ${doc.categoryTitle}`;
  return {
    title,
    description: doc.description,
    alternates: { canonical: doc.url },
    openGraph: {
      type: "article",
      title,
      description: doc.description,
      url: doc.url,
      siteName: site.name,
      section: doc.categoryTitle,
    },
  };
}

export default async function DocPage({ params }: Props) {
  const content = getContent();
  const doc = getDoc((await params).slug, content);
  if (!doc) notFound();

  const i = content.docs.indexOf(doc);
  const prev = content.docs[i - 1];
  const next = content.docs[i + 1];
  const category = content.categories.find((c) => c.slug === doc.category)!;
  const crumbs = [
    { label: site.name, href: "/" },
    { label: category.title, href: category.docs[0].url },
    ...(doc.group ? [{ label: doc.group }] : []),
  ];

  return (
    <article className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-neutral-500">
        {crumbs.map((c) => (
          <span key={c.label} className="flex items-center gap-1">
            {"href" in c && c.href ? (
              <Link href={c.href} className="hover:text-neutral-900 dark:hover:text-neutral-100">
                {c.label}
              </Link>
            ) : (
              <span>{c.label}</span>
            )}
            <ChevronRight className="size-3.5" />
          </span>
        ))}
        <span aria-current="page" className="text-neutral-900 dark:text-neutral-100">
          {doc.title}
        </span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{doc.title}</h1>

      <div className="prose prose-neutral dark:prose-invert prose-a:text-accent dark:prose-a:text-accent-soft prose-headings:scroll-mt-20 prose-pre:bg-neutral-100 prose-pre:text-neutral-800 dark:prose-pre:bg-neutral-900 dark:prose-pre:text-neutral-200 prose-code:before:content-none prose-code:after:content-none mt-6 max-w-none">
        {doc.empty && !doc.images.length && !doc.visualizations.length ? (
          <p className="text-neutral-500 italic">This topic is still being written.</p>
        ) : (
          <LangSwitch
            en={<Markdown doc={doc} />}
            {...Object.fromEntries(
              Object.entries(doc.translations).map(([lang, body]) => [lang, <Markdown key={lang} doc={doc} body={body} />]),
            )}
          />
        )}

        {doc.images.map((img) => (
          <figure key={img.path}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt={img.caption} loading="lazy" className="rounded-lg" />
            <figcaption>{img.caption}</figcaption>
          </figure>
        ))}
      </div>

      {doc.visualizations.map((v) => (
        <section key={v.path} className="mt-8">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold">{v.caption}</h2>
            <a
              href={v.url}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1 text-sm text-accent dark:text-accent-soft"
            >
              <Maximize2 className="size-3.5" /> Open full screen
            </a>
          </div>
          <iframe
            src={v.url}
            title={v.caption}
            sandbox="allow-scripts"
            loading="lazy"
            className="h-[70vh] w-full rounded-lg border border-neutral-200 bg-white dark:border-neutral-800"
          />
        </section>
      ))}

      <nav aria-label="Pagination" className="mt-12 grid gap-4 border-t border-neutral-200 pt-6 sm:grid-cols-2 dark:border-neutral-800">
        {prev ? (
          <Link
            href={prev.url}
            className="group rounded-lg border border-neutral-200 p-4 hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
          >
            <span className="flex items-center gap-1 text-xs text-neutral-500">
              <ChevronLeft className="size-3.5" /> Previous
            </span>
            <span className="mt-1 block font-medium group-hover:text-accent dark:group-hover:text-accent-soft">
              {prev.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={next.url}
            className="group rounded-lg border border-neutral-200 p-4 text-right hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
          >
            <span className="flex items-center justify-end gap-1 text-xs text-neutral-500">
              Next <ChevronRight className="size-3.5" />
            </span>
            <span className="mt-1 block font-medium group-hover:text-accent dark:group-hover:text-accent-soft">
              {next.title}
            </span>
          </Link>
        )}
      </nav>
    </article>
  );
}
