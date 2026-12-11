import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getContent } from "@/lib/content";
import { site } from "@/lib/site";

const BANNER = "assets/banner.svg";

export default function Home() {
  const { categories, docs, assets } = getContent();
  const banner = assets.includes(BANNER);
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
      {banner && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/content/${BANNER}`}
          alt=""
          width={1280}
          height={400}
          className="mb-10 h-auto w-full rounded-xl border border-neutral-200 shadow-lg dark:border-neutral-800"
        />
      )}
      <section className="max-w-3xl">
        <span className="inline-flex rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
          {docs.length} topics · {categories.length} categories
        </span>
        <h1 className={banner ? "sr-only" : "mt-5 text-4xl font-bold tracking-tight sm:text-5xl"}>{site.name}</h1>
        <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400">{site.description}</p>
        {docs[0] && (
          <Link
            href={docs[0].url}
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
          >
            Start reading <ArrowRight className="size-4" />
          </Link>
        )}
      </section>

      <section aria-label="Categories" className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.slug}
            className="rounded-xl border border-neutral-200 p-5 dark:border-neutral-800 dark:bg-neutral-900/40"
          >
            <h2 className="font-semibold">{cat.title}</h2>
            <ul className="mt-3 space-y-1.5">
              {cat.docs.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={d.url}
                    className="text-sm text-neutral-600 hover:text-accent dark:text-neutral-400 dark:hover:text-accent-soft"
                  >
                    {d.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
