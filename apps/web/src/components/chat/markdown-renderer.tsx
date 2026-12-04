'use client';

import { isValidElement, memo, type ReactElement, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './code-block';
import { MermaidDiagram } from './mermaid-diagram';

function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement(node))
    return textOf((node as ReactElement<{ children?: ReactNode }>).props.children);
  return '';
}

const components: Components = {
  pre({ children }) {
    const child = Array.isArray(children) ? children[0] : children;
    const className = isValidElement(child)
      ? ((child as ReactElement<{ className?: string }>).props.className ?? '')
      : '';
    const language = /language-([\w-]+)/.exec(className)?.[1] ?? null;
    const code = textOf(child).replace(/\n$/, '');
    if (language === 'mermaid') {
      return <MermaidDiagram source={code} />;
    }
    return (
      <CodeBlock language={language} code={code}>
        {children}
      </CodeBlock>
    );
  },
  a({ href, children }) {
    const external = typeof href === 'string' && /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer nofollow' } : {})}
      >
        {children}
      </a>
    );
  },
  table({ children }) {
    return (
      <div className="overflow-x-auto">
        <table>{children}</table>
      </div>
    );
  },
};

/**
 * Safe Markdown rendering for LLM/agent output: raw HTML is NOT enabled (no rehype-raw),
 * dangerous URLs are stripped by react-markdown's default urlTransform.
 */
export const MarkdownRenderer = memo(function MarkdownRenderer({
  content,
}: {
  readonly content: string;
}) {
  return (
    <div className="prose-chat">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, { ignoreMissing: true, plainText: ['mermaid'] }]]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});
