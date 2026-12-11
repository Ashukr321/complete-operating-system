// @vitest-environment node
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getDoc, loadContent, resolveAsset, resolveLink, type Content } from "@/lib/content";

const repoRoot = path.resolve(__dirname, "../../../..");
const fixtureRoot = path.resolve(__dirname, "../fixtures/notes");

/** Every image path that shows on some page, either linked in a body or auto-placed. */
function shownImages(content: Content) {
  const shown = new Set<string>();
  for (const doc of content.docs) {
    for (const img of doc.images) shown.add(img.path);
    for (const v of doc.visualizations) shown.add(v.path);
    for (const m of doc.body.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)|<img[^>]*src="([^"]+)"/g)) {
      const url = resolveAsset(doc, m[1] ?? m[2], content);
      if (url?.startsWith("/content/"))
        shown.add(decodeURIComponent(url.slice("/content/".length)));
    }
  }
  return shown;
}

describe.each([
  ["real notes", repoRoot],
  ["fixture", fixtureRoot],
])("content loader (%s)", (_name, root) => {
  const content = loadContent(root);

  it("finds docs and categories", () => {
    expect(content.categories.length).toBeGreaterThan(0);
    expect(content.docs.length).toBeGreaterThan(0);
  });

  it("gives every doc a unique, URL-safe slug and a title", () => {
    const slugs = content.docs.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const d of content.docs) {
      expect(d.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)*$/);
      expect(d.title.trim()).not.toBe("");
      expect(d.description.length).toBeLessThanOrEqual(160);
    }
  });

  it("keeps every mermaid diagram unchanged in translations", () => {
    const mermaid = (md: string) => [...md.matchAll(/```mermaid[\s\S]*?```/g)].map((m) => m[0]);
    for (const d of content.docs)
      for (const [lang, body] of Object.entries(d.translations))
        expect(mermaid(body), `${d.file} (${lang})`).toEqual(mermaid(d.body));
  });

  it("never titles a doc 'Concept'", () => {
    expect(content.docs.filter((d) => d.title === "Concept")).toEqual([]);
  });

  it("maps a README to its folder URL and returns undefined for a missing doc", () => {
    const readme = content.docs.find((d) => d.file?.endsWith("/README.md"))!;
    expect(readme.url).toBe(`/docs/${readme.slug}`);
    expect(readme.slug.split("/").length).toBe(readme.file!.split("/").length - 1);
    expect(getDoc("does/not/exist", content)).toBeUndefined();
  });

  it("shows every repo image on at least one page", () => {
    const shown = shownImages(content);
    expect(content.assets.filter((a) => !shown.has(a))).toEqual([]);
  });

  it("never serves files from website/, .git or .claude", () => {
    expect(content.assets.filter((a) => /^(website|\.git|\.claude)\//.test(a))).toEqual([]);
  });
});

describe("real notes", () => {
  const content = loadContent(repoRoot);

  it("turns the root README into an Overview page in the first category", () => {
    const overview = content.docs[0];
    expect(overview.file).toBe("README.md");
    expect(overview.title).toBe("Overview");
    expect(overview.category).toBe(content.categories[0].slug);
  });

  it("rewrites .md and folder links to doc URLs", () => {
    const roadmap = content.docs.find((d) => d.file === "00-roadmap/README.md")!;
    expect(resolveLink(roadmap, "diagrams.md", content)).toBe("/docs/roadmap#diagrams");
    expect(resolveLink(roadmap, "../01-os-fundamentals", content)).toBe("/docs/os-fundamentals");
  });

  it("folds diagrams.md into its README page instead of giving it a page", () => {
    expect(content.docs.filter((d) => /diagrams\.md$/i.test(d.file ?? ""))).toEqual([]);
    const fundamentals = content.docs.find((d) => d.file === "01-os-fundamentals/README.md")!;
    expect(fundamentals.merged).toEqual(["01-os-fundamentals/diagrams.md"]);
    expect(fundamentals.body).toContain('<h2 id="diagrams">Diagrams</h2>');
    expect(fundamentals.body).toContain("```mermaid");
  });

  it("drops the 'Diagrams: diagrams.md' pointer from every page", () => {
    for (const d of content.docs) expect(d.body).not.toMatch(/\]\((\.\/)?diagrams\.md\)/i);
  });

  it("hides the opening 'Day N … interview topics' note on every page", () => {
    for (const d of content.docs) {
      const opening = d.body.trim().split(/\n\s*\n/).slice(0, 2).join("\n\n");
      expect(opening).not.toMatch(/^>.*(\bDay \d|interview topics|Built from)/im);
    }
    // the roadmap's own day-by-day table is real content and stays
    expect(content.docs.find((d) => d.file === "00-roadmap/README.md")!.body).toContain("**Day 1**");
  });
});

describe("fixture image placement", () => {
  const content = loadContent(fixtureRoot);
  const intro = content.docs.find((d) => d.file === "01_Intro/README.md")!;

  it("resolves linked images, including URL-encoded names and raw <img>", () => {
    expect(resolveAsset(intro, "images/arch%20diagram.svg", content)).toBe(
      "/content/01_Intro/images/arch%20diagram.svg",
    );
    expect(resolveAsset(intro, "images/raw.svg", content)).toBe("/content/01_Intro/images/raw.svg");
  });

  it("puts an image on the doc whose file name contains its words", () => {
    const doc = content.docs.find((d) => d.file === "01_Intro/validation-vs-sanitization.md")!;
    expect(doc.images.map((i) => i.path)).toContain("01_Intro/validation.svg");
  });

  it("puts an unlinked image on the nearest README, and HTML as a visualization", () => {
    expect(intro.images.map((i) => i.path)).toContain("01_Intro/orphan-chart.svg");
    expect(intro.visualizations.map((v) => v.path)).toEqual(["01_Intro/viz.html"]);
  });

  it("gives an image-only folder its own page", () => {
    const page = content.docs.find((d) => d.dir === "02_Diagrams/flows")!;
    expect(page.file).toBeUndefined();
    expect(page.url).toBe("/docs/diagrams/flows");
    expect(page.images.map((i) => i.path)).toEqual(["02_Diagrams/flows/flow.svg"]);
  });

  it("names concept.md after its folder and flags empty files", () => {
    expect(content.docs.find((d) => d.file === "01_Intro/sub/concept.md")!.title).toBe("Sub");
    expect(content.docs.find((d) => d.file === "02_Diagrams/README.md")!.empty).toBe(true);
  });

  it("attaches a .hinglish.md sibling as a translation, not a page of its own", () => {
    const doc = content.docs.find((d) => d.file === "01_Intro/validation-vs-sanitization.md")!;
    expect(doc.translations.hinglish?.trim()).toBe("Input validate kyun karte hain.");
    expect(doc.translations.hi).toBeUndefined();
    expect(content.docs.some((d) => /\.(hi|hinglish)\.md$/.test(d.file ?? ""))).toBe(false);
  });

  it("renders links to missing notes as plain text (null)", () => {
    expect(resolveLink(intro, "nope.md", content)).toBeNull();
    expect(resolveLink(intro, "validation-vs-sanitization.md", content)).toBe(
      "/docs/intro/validation-vs-sanitization",
    );
  });
});
