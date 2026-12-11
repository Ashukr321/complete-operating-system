import fs from "node:fs";
import path from "node:path";
import type { TranslatedLang } from "./lang";

/**
 * Reads the markdown notes from the repo root at build time.
 * Every page is prerendered, so none of this runs on the server at request time.
 */

/** Repo-relative image paths that are unrelated to the notes and must not be placed on a page. */
export const IGNORED_IMAGES: string[] = [];

const SKIP_DIRS = new Set(["website", "node_modules"]);
const IMAGE_EXT = /\.(svg|png|jpe?g|webp|gif)$/i;
const ASSET_EXT = /\.(svg|png|jpe?g|webp|gif|html)$/i;
const CATEGORY_DIR = /^\d+[-_ ]+.+/;
const NUMBER_PREFIX = /^\d+[-_ ]+/;

const ACRONYMS: Record<string, string> = {
  os: "OS",
  api: "API",
  apis: "APIs",
  bios: "BIOS",
  cmos: "CMOS",
  cpu: "CPU",
  io: "I/O",
  ipc: "IPC",
  mmu: "MMU",
  pcb: "PCB",
  raid: "RAID",
  rtos: "RTOS",
  tlb: "TLB",
  fcfs: "FCFS",
  sjf: "SJF",
  srtf: "SRTF",
  xss: "XSS",
  csrf: "CSRF",
  cors: "CORS",
  html: "HTML",
  css: "CSS",
  http: "HTTP",
  url: "URL",
  dom: "DOM",
};

const TRANSLATED: TranslatedLang[] = ["hinglish", "hi"];
const TRANSLATION_FILE = /\.(hi|hinglish)\.md$/i;
const translationOf = (file: string, lang: TranslatedLang) => file.replace(/\.md$/i, `.${lang}.md`);

export type PageAsset = { path: string; url: string; caption: string };

export type Doc = {
  slug: string;
  url: string;
  title: string;
  description: string;
  category: string;
  categoryTitle: string;
  group?: string;
  /** Repo-relative path of the .md file; undefined for an image-only folder page. */
  file?: string;
  /** Repo-relative folder the doc lives in (links and images resolve from here). */
  dir: string;
  body: string;
  /** Hindi / Hinglish bodies from sibling `name.hi.md` / `name.hinglish.md` files, when present. */
  translations: Partial<Record<TranslatedLang, string>>;
  empty: boolean;
  /** diagrams.md files folded into this page (they get no page of their own). */
  merged: string[];
  images: PageAsset[];
  visualizations: PageAsset[];
};

export type Category = { slug: string; title: string; docs: Doc[] };

export type Content = {
  root: string;
  categories: Category[];
  docs: Doc[];
  /** Repo-relative paths of every servable asset (images + html). */
  assets: string[];
};

// ---- fs helpers: the turbopackIgnore hints keep Turbopack from tracing the whole repo ----

const abs = (root: string, rel: string) =>
  path.join(/*turbopackIgnore: true*/ root, rel);
const readDir = (dir: string) =>
  fs.readdirSync(/*turbopackIgnore: true*/ dir, { withFileTypes: true });
const readText = (file: string) =>
  fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8");

export function contentRoot() {
  return (
    process.env.CONTENT_DIR ??
    path.join(/*turbopackIgnore: true*/ process.cwd(), "..")
  );
}

// ---- naming ----

export function slugify(name: string) {
  return name
    .replace(/\.md$/i, "")
    .replace(NUMBER_PREFIX, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function fixAcronyms(text: string) {
  return text.replace(
    /\b[A-Za-z]+\b/g,
    (w) => ACRONYMS[w.toLowerCase()] ?? w,
  );
}

export function titleize(name: string) {
  const words = name
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(NUMBER_PREFIX, "")
    .split(/[-_ ]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1));
  return fixAcronyms(words.join(" "));
}

const words = (name: string) =>
  name
    .replace(/\.[a-z0-9]+$/i, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

const DIAGRAMS_FILE = /^diagrams\.md$/i;
const assetUrl = (rel: string) =>
  "/content/" + rel.split("/").map(encodeURIComponent).join("/");
const isExternal = (href: string) => /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href);
const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** Resolve a relative link/src from a doc's folder to a repo-relative path, or null if it escapes the repo. */
function resolveRel(dir: string, target: string) {
  const joined = path.posix.normalize(path.posix.join(dir || ".", target));
  if (joined.startsWith("..") || path.posix.isAbsolute(joined)) return null;
  return joined.replace(/\/$/, "") || ".";
}

// ---- markdown parsing ----

/** Lines outside fenced code blocks, with their index. */
function proseLines(md: string) {
  const out: { line: string; i: number }[] = [];
  let fence = false;
  md.split(/\r?\n/).forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) {
      fence = !fence;
      return;
    }
    if (!fence) out.push({ line, i });
  });
  return out;
}

function extractTitle(md: string) {
  const lines = md.split(/\r?\n/);
  const h1 = proseLines(md).find(({ line }) => /^#\s+\S/.test(line));
  if (!h1) return { h1: undefined, body: md };
  const text = h1.line
    .replace(/^#\s+/, "")
    .replace(/\s+#*\s*$/, "")
    .replace(/^\d+\s*[—–-]\s*/, "")
    .trim();
  if (text.length > 60) return { h1: undefined, body: md };
  lines.splice(h1.i, 1);
  return { h1: text, body: lines.join("\n") };
}

/** Drop an opening blockquote that is only a study-plan note ("Day 3 … + interview topics 14 …"). */
function stripPlanNote(md: string) {
  const lines = md.split(/\r?\n/);
  let start = 0;
  const skipBlank = () => {
    while (start < lines.length && lines[start].trim() === "") start++;
  };
  skipBlank();
  // An H1 too long to become the title stays in the body; the note may sit right under it.
  if (/^#\s/.test(lines[start] ?? "")) {
    start++;
    skipBlank();
  }
  let end = start;
  while (end < lines.length && /^\s*>/.test(lines[end])) end++;
  if (end === start) return md;
  const quote = lines.slice(start, end).join(" ");
  if (!/\bDay \d|interview topics?|Diagrams(?: for this page)?:|Built from/i.test(quote)) return md;
  lines.splice(start, end - start);
  return lines.join("\n");
}

/** Push every heading one level down (outside code blocks) so a merged file nests under its section. */
function demoteHeadings(md: string) {
  const lines = md.split(/\r?\n/);
  for (const { line, i } of proseLines(md))
    if (/^#{1,5}\s/.test(line)) lines[i] = "#" + line;
  return lines.join("\n");
}

function plain(md: string) {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractDescription(body: string) {
  let para: string[] = [];
  const paragraphs: string[] = [];
  for (const { line } of proseLines(body)) {
    if (line.trim() === "") {
      if (para.length) paragraphs.push(para.join(" "));
      para = [];
    } else para.push(line.trim());
  }
  if (para.length) paragraphs.push(para.join(" "));
  const first = paragraphs.find(
    (p) => !/^(#|>|\||[-*+]\s|\d+[.)]\s|---|\*\*\*|<|!\[)/.test(p),
  );
  if (!first) return "";
  const text = plain(first);
  if (text.length <= 160) return text;
  return text.slice(0, 157).replace(/\s+\S*$/, "") + "…";
}

function linkedImages(md: string) {
  const srcs: string[] = [];
  for (const m of md.matchAll(
    /!\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"']*["'])?\s*\)/g,
  ))
    srcs.push(m[1]);
  for (const m of md.matchAll(/<img\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi))
    srcs.push(m[1]);
  return srcs;
}

// ---- loader ----

function walkAssets(root: string, rel = ""): string[] {
  const out: string[] = [];
  for (const e of readDir(abs(root, rel))) {
    const child = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) {
      if (e.name.startsWith(".") || SKIP_DIRS.has(e.name)) continue;
      out.push(...walkAssets(root, child));
    } else if (ASSET_EXT.test(e.name)) out.push(child);
  }
  return out;
}

type Draft = Omit<Doc, "images" | "visualizations">;

const bodyOf = (root: string, file: string) => stripPlanNote(extractTitle(readText(abs(root, file))).body);

function translationsOf(root: string, file: string) {
  const out: Partial<Record<TranslatedLang, string>> = {};
  for (const lang of TRANSLATED) {
    const t = translationOf(file, lang);
    if (fs.existsSync(abs(root, t))) out[lang] = bodyOf(root, t);
  }
  return out;
}

/** Fold a diagrams.md body into the end of its README body. */
function withDiagrams(body: string, dBody: string) {
  // The "Diagrams: [diagrams.md](diagrams.md)" pointer is pointless once the diagrams are on this page.
  const b = body.replace(/[ \t]*Diagrams(?: for this page)?:\s*\[[^\]]*\]\((?:\.\/)?diagrams\.md\)/gi, "");
  return dBody ? `${b.trimEnd()}\n\n<h2 id="diagrams">Diagrams</h2>\n\n${demoteHeadings(dBody)}\n` : b;
}

function makeDoc(
  root: string,
  file: string,
  slug: string,
  cat: { slug: string; title: string },
  group: string | undefined,
  forcedTitle: string | undefined,
): Draft {
  const raw = readText(abs(root, file));
  const extracted = extractTitle(raw);
  const h1 = extracted.h1;
  const body = stripPlanNote(extracted.body);
  const name = path.posix.basename(file);
  const folderNamed = /^(readme|concept)\.md$/i.test(name);
  const dir = path.posix.dirname(file) === "." ? "" : path.posix.dirname(file);
  const title = fixAcronyms(
    forcedTitle ??
      (folderNamed
        ? titleize(path.posix.basename(dir || cat.slug))
        : (h1 ?? titleize(name))),
  );
  return {
    slug,
    url: `/docs/${slug}`,
    title,
    description:
      extractDescription(body) || `${title}: ${cat.title} notes.`,
    category: cat.slug,
    categoryTitle: cat.title,
    group,
    file,
    dir,
    body,
    translations: translationsOf(root, file),
    empty: body.trim() === "",
    merged: [],
  };
}

function collect(
  root: string,
  dirRel: string,
  slugParts: string[],
  cat: { slug: string; title: string },
  group: string | undefined,
  out: Draft[],
) {
  const entries = readDir(abs(root, dirRel)).sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true }),
  );
  const md = entries.filter(
    (e) => e.isFile() && /\.md$/i.test(e.name) && !TRANSLATION_FILE.test(e.name),
  );
  const readme = md.find((e) => /^readme\.md$/i.test(e.name));
  // A diagrams.md next to a README is shown at the end of that README's page, not as its own page.
  const diagrams = readme ? md.find((e) => DIAGRAMS_FILE.test(e.name)) : undefined;
  const ordered = readme
    ? [readme, ...md.filter((e) => e !== readme && e !== diagrams)]
    : md;

  for (const e of ordered) {
    const file = `${dirRel}/${e.name}`;
    const slug =
      e === readme
        ? slugParts.join("/")
        : [...slugParts, slugify(e.name)].join("/");
    const doc = makeDoc(root, file, slug, cat, group, undefined);
    if (e === readme && diagrams) {
      const dFile = `${dirRel}/${diagrams.name}`;
      const dBody = extractTitle(readText(abs(root, dFile))).body.trim();
      doc.body = withDiagrams(doc.body, dBody);
      if (dBody) doc.empty = false;
      for (const lang of TRANSLATED) {
        const body = doc.translations[lang];
        if (body === undefined) continue;
        const dt = translationOf(dFile, lang);
        // A missing translated diagrams file falls back to the English one: mermaid is mostly language-neutral.
        const tBody = fs.existsSync(abs(root, dt)) ? extractTitle(readText(abs(root, dt))).body.trim() : dBody;
        doc.translations[lang] = withDiagrams(body, tBody);
      }
      doc.merged.push(dFile);
    }
    out.push(doc);
  }

  const hasAssets = entries.some(
    (e) =>
      e.isFile() &&
      ASSET_EXT.test(e.name) &&
      !IGNORED_IMAGES.includes(`${dirRel}/${e.name}`),
  );
  if (!md.length && hasAssets) {
    // An image-only folder still gets a page so its diagrams show.
    out.push({
      slug: slugParts.join("/"),
      url: `/docs/${slugParts.join("/")}`,
      title: titleize(path.posix.basename(dirRel)),
      description: `Diagrams for ${titleize(path.posix.basename(dirRel))} — ${cat.title}.`,
      category: cat.slug,
      categoryTitle: cat.title,
      group,
      dir: dirRel,
      body: "",
      translations: {},
      empty: true,
      merged: [],
    });
  }

  for (const e of entries) {
    if (!e.isDirectory() || e.name.startsWith(".") || SKIP_DIRS.has(e.name))
      continue;
    const title = titleize(e.name);
    collect(
      root,
      `${dirRel}/${e.name}`,
      [...slugParts, slugify(e.name)],
      cat,
      group ? `${group} › ${title}` : title,
      out,
    );
  }
}

export function loadContent(root: string): Content {
  const assets = walkAssets(root);
  const catDirs = readDir(root)
    .filter(
      (e) =>
        e.isDirectory() &&
        CATEGORY_DIR.test(e.name) &&
        !e.name.startsWith(".") &&
        !SKIP_DIRS.has(e.name),
    )
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const drafts: Draft[] = [];
  const categories: { slug: string; title: string }[] = [];
  catDirs.forEach((name, idx) => {
    const cat = { slug: slugify(name), title: titleize(name) };
    categories.push(cat);
    if (idx === 0 && fs.existsSync(abs(root, "README.md"))) {
      drafts.push(
        makeDoc(root, "README.md", `${cat.slug}/overview`, cat, undefined, "Overview"),
      );
    }
    collect(root, name, [cat.slug], cat, undefined, drafts);
  });

  const docs: Doc[] = drafts.map((d) => ({
    ...d,
    images: [],
    visualizations: [],
  }));

  // ---- place every image / visualization on a page ----
  const inBody = new Map<Doc, Set<string>>();
  const linked = new Set<string>();
  const assetSet = new Set(assets);
  for (const doc of docs) {
    const set = new Set<string>();
    for (const src of linkedImages(doc.body)) {
      if (isExternal(src) || src.startsWith("/")) continue;
      const rel = resolveRel(doc.dir, safeDecode(src.split(/[?#]/)[0]));
      if (rel && assetSet.has(rel)) {
        set.add(rel);
        linked.add(rel);
      }
    }
    inBody.set(doc, set);
  }

  const attach = (doc: Doc, rel: string) => {
    if (inBody.get(doc)?.has(rel)) return;
    const list = IMAGE_EXT.test(rel) ? doc.images : doc.visualizations;
    if (list.some((a) => a.path === rel)) return;
    list.push({ path: rel, url: assetUrl(rel), caption: titleize(path.posix.basename(rel)) });
  };

  const nearestDoc = (dir: string): Doc | undefined => {
    let d = dir;
    for (;;) {
      const here = docs.filter((x) => x.dir === d);
      const pick =
        here.find((x) => !x.file || /^readme\.md$/i.test(path.posix.basename(x.file))) ??
        here[0];
      if (pick) return pick;
      if (d === "") return docs[0];
      d = d.includes("/") ? d.slice(0, d.lastIndexOf("/")) : "";
    }
  };

  for (const rel of assets) {
    if (IGNORED_IMAGES.includes(rel)) continue;
    const top = rel.split("/")[0];
    let placed = linked.has(rel);
    if (IMAGE_EXT.test(rel)) {
      const imgWords = words(path.posix.basename(rel));
      for (const doc of docs) {
        if (!doc.file || doc.file.split("/")[0] !== top) continue;
        const docWords = new Set(words(path.posix.basename(doc.file)));
        if (imgWords.length && imgWords.every((w) => docWords.has(w))) {
          attach(doc, rel);
          placed = true;
        }
      }
    }
    if (!placed) {
      const dir = path.posix.dirname(rel) === "." ? "" : path.posix.dirname(rel);
      const doc = nearestDoc(dir);
      if (doc) attach(doc, rel);
    }
  }

  return {
    root,
    categories: categories.map((c) => ({
      ...c,
      docs: docs.filter((d) => d.category === c.slug),
    })),
    docs,
    assets: assets.filter((a) => !IGNORED_IMAGES.includes(a)),
  };
}

let cache: Content | undefined;
export function getContent(): Content {
  cache ??= loadContent(contentRoot());
  return cache;
}

export function getDoc(slug: string[] | string, content = getContent()) {
  const s = Array.isArray(slug) ? slug.join("/") : slug;
  return content.docs.find((d) => d.slug === s);
}

/** Map a markdown link to a site URL. Returns null when it points to a note that doesn't exist. */
export function resolveLink(
  doc: Pick<Doc, "dir">,
  href: string,
  content = getContent(),
): string | null {
  if (!href || href.startsWith("#") || isExternal(href) || href.startsWith("/"))
    return href;
  const [p, hash] = href.split("#");
  const rel = resolveRel(doc.dir, safeDecode(p.split("?")[0]));
  if (!rel) return null;
  const suffix = hash ? `#${hash}` : "";
  const byFile = content.docs.find((d) => d.file === rel);
  if (byFile) return byFile.url + suffix;
  const mergedInto = content.docs.find((d) => d.merged.includes(rel));
  if (mergedInto) return `${mergedInto.url}${suffix || "#diagrams"}`;
  if (!/\.md$/i.test(rel)) {
    const folder = content.docs.find(
      (d) =>
        d.dir === rel &&
        (!d.file || /^readme\.md$/i.test(path.posix.basename(d.file))),
    );
    if (folder) return folder.url + suffix;
    if (content.assets.includes(rel)) return assetUrl(rel);
  }
  return null;
}

/** Map an image src to its /content URL (or leave external URLs alone). */
export function resolveAsset(
  doc: Pick<Doc, "dir">,
  src: string,
  content = getContent(),
): string | null {
  if (!src) return null;
  if (isExternal(src) || src.startsWith("/")) return src;
  const rel = resolveRel(doc.dir, safeDecode(src.split(/[?#]/)[0]));
  return rel && content.assets.includes(rel) ? assetUrl(rel) : null;
}
