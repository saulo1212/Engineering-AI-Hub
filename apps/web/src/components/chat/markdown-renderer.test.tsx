import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarkdownRenderer } from './markdown-renderer';

describe('MarkdownRenderer', () => {
  it('renders GitHub-flavoured Markdown tables and code blocks with copy action', () => {
    render(
      <MarkdownRenderer content={'| A | B |\n|---|---|\n| 1 | 2 |\n\n```ts\nconst a = 1;\n```'} />,
    );
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copiar código' })).toBeInTheDocument();
  });

  it('does not render raw HTML from agent output', () => {
    const { container } = render(
      <MarkdownRenderer content={'<script>alert(1)</script><img src=x onerror="alert(1)">'} />,
    );
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  it('neutralises javascript: links and hardens external links', () => {
    const { container } = render(
      <MarkdownRenderer content={'[bad](javascript:alert(1)) [ok](https://example.com)'} />,
    );
    const links = [...container.querySelectorAll('a')];
    expect(links.some((link) => link.getAttribute('href')?.startsWith('javascript:'))).toBe(false);
    const external = links.find((link) => link.getAttribute('href') === 'https://example.com');
    expect(external).toHaveAttribute('rel', 'noopener noreferrer nofollow');
  });
});
