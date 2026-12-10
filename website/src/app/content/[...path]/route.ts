import fs from "node:fs";
import path from "node:path";
import { getContent } from "@/lib/content";

// Only files listed by generateStaticParams exist; any other path is a 404.
export const dynamic = "force-static";
export const dynamicParams = false;

const TYPES: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
};

export function generateStaticParams() {
  return getContent().assets.map((rel) => ({ path: rel.split("/") }));
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const parts = (await params).path.map((p) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  });
  const rel = parts.join("/");
  const content = getContent();
  if (!content.assets.includes(rel)) return new Response("Not found", { status: 404 });
  const data = fs.readFileSync(
    path.join(/*turbopackIgnore: true*/ content.root, rel),
  );
  return new Response(data, {
    headers: {
      "Content-Type": TYPES[path.extname(rel).toLowerCase()] ?? "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
