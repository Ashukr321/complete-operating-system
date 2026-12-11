import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import type { Element, Text } from "hast";
import { resolveAsset, resolveLink, type Doc } from "@/lib/content";
import Mermaid from "./mermaid";

/** The source of a ```mermaid block, or null if this <pre> is ordinary code. */
function mermaidSource(pre?: Element) {
  const code = pre?.children.find((c): c is Element => c.type === "element" && c.tagName === "code");
  const cls = code?.properties?.className;
  if (!code || !Array.isArray(cls) || !cls.includes("language-mermaid")) return null;
  return code.children.map((c) => (c as Text).value ?? "").join("").trim();
}

// Server component: links and images are resolved against the repo at build time.
export default function Markdown({ doc, body = doc.body }: { doc: Doc; body?: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        a: ({ href, children, id }) => {
          const url = resolveLink(doc, href ?? "");
          if (url === null) return <span>{children}</span>;
          if (url.startsWith("/") && !url.startsWith("/content/"))
            return <Link href={url}>{children}</Link>;
          const external = /^https?:/.test(url);
          return (
            <a
              id={id}
              href={url}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {children}
            </a>
          );
        },
        img: ({ src, alt, title }) => {
          const url = typeof src === "string" ? resolveAsset(doc, src) : null;
          if (!url) return alt ? <span>{alt}</span> : null;
          // eslint-disable-next-line @next/next/no-img-element
          return <img src={url} alt={alt ?? ""} title={title} loading="lazy" />;
        },
        pre: ({ node, children }) => {
          const chart = mermaidSource(node);
          return chart ? <Mermaid chart={chart} /> : <pre>{children}</pre>;
        },
        table: ({ children }) => (
          <div className="not-prose my-6 overflow-x-auto rounded-lg border border-neutral-200 dark:border-neutral-800">
            <table className="w-full border-collapse text-left text-sm [&_code]:rounded [&_code]:bg-neutral-100 [&_code]:px-1 [&_code]:text-[0.85em] dark:[&_code]:bg-neutral-800 [&_td]:border-t [&_td]:border-neutral-200 [&_td]:px-3 [&_td]:py-2 [&_td]:align-top dark:[&_td]:border-neutral-800 [&_th]:bg-neutral-50 [&_th]:px-3 [&_th]:py-2 [&_th]:font-semibold dark:[&_th]:bg-neutral-900">
              {children}
            </table>
          </div>
        ),
      }}
    >
      {body}
    </ReactMarkdown>
  );
}
