"use client";

import { useEffect, useId, useRef } from "react";

/**
 * Renders a Mermaid diagram on the client. The source stays visible as a code block until
 * the SVG is ready (and if Mermaid can't parse it). Re-renders when the theme toggles.
 */
export default function Mermaid({ chart }: { chart: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null); // React never renders children here, so innerHTML is safe
  const id = "m" + useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    let cancelled = false;
    const draw = async () => {
      const el = ref.current;
      if (!el || !host.current) return;
      const { default: mermaid } = await import("mermaid");
      const dark = document.documentElement.classList.contains("dark");
      mermaid.initialize({
        startOnLoad: false,
        theme: dark ? "dark" : "default",
        securityLevel: "strict",
        fontFamily: "inherit",
      });
      try {
        const { svg } = await mermaid.render(id, chart);
        if (!cancelled && host.current) {
          host.current.innerHTML = svg;
          el.dataset.rendered = "true";
        }
      } catch {
        document.getElementById(id)?.remove(); // mermaid leaves an error node behind
      }
    };
    draw();
    const observer = new MutationObserver(draw);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [chart, id]);

  return (
    <div
      ref={ref}
      className="group not-prose my-6 overflow-x-auto rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div ref={host} className="flex justify-center [&>svg]:h-auto [&>svg]:max-w-full" />
      <pre className="w-full overflow-x-auto text-xs text-neutral-500 group-data-[rendered=true]:hidden">
        {chart}
      </pre>
    </div>
  );
}
