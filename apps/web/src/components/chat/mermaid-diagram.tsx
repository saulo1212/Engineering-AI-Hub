'use client';

import { useEffect, useId, useState } from 'react';

let mermaidInitialized = false;

/**
 * Renders Mermaid diagrams produced by agents. `securityLevel: 'strict'` makes
 * Mermaid sanitize labels (DOMPurify) and disables click handlers/scripts.
 */
export function MermaidDiagram({ source }: { readonly source: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    import('mermaid')
      .then(async ({ default: mermaid }) => {
        if (!mermaidInitialized) {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: 'strict',
            theme: 'dark',
            fontFamily: 'inherit',
          });
          mermaidInitialized = true;
        }
        const result = await mermaid.render(`mermaid-${id}`, source);
        if (active) setSvg(result.svg);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [id, source]);

  if (failed) {
    return (
      <pre className="overflow-x-auto rounded-lg border border-border bg-background p-3 text-xs">
        <code>{source}</code>
      </pre>
    );
  }
  if (!svg) {
    return (
      <div
        role="status"
        className="h-32 animate-pulse rounded-lg bg-surface-elevated"
        aria-label="Carregando diagrama"
      />
    );
  }
  return (
    <div
      role="img"
      className="overflow-x-auto rounded-lg border border-border bg-background p-4 [&_svg]:mx-auto"
      aria-label="Diagrama"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG produced by Mermaid with securityLevel "strict" (sanitized by DOMPurify)
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
