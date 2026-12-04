'use client';

import type { AgentId } from '@eah/contracts';
import { CircleAlert, CircleCheck, FileText, Loader2, Square } from 'lucide-react';
import { AGENT_VISUALS } from '@/components/agents/agent-visuals';
import { DemoBadge } from '@/components/shared/demo-badge';
import type { ChatMessage } from '@/features/chat/use-demo-chat';
import { initialsOf } from '@/lib/format';
import { cn } from '@/lib/utils';
import { MarkdownRenderer } from './markdown-renderer';

const timeFormatter = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

export function UserMessage({
  message,
  userName,
}: {
  readonly message: ChatMessage;
  readonly userName: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/25 text-xs font-semibold text-[#ddd6fe]"
      >
        {initialsOf(userName)}
      </span>
      <div className="flex-1 rounded-xl bg-gradient-to-r from-primary/45 to-primary/25 px-4 py-3 ring-1 ring-primary/40">
        <p className="whitespace-pre-wrap text-sm">{message.content}</p>
        <time className="mt-1 block text-[11px] text-[#ddd6fe]/80" dateTime={message.createdAt}>
          {timeFormatter.format(new Date(message.createdAt))}
        </time>
      </div>
    </div>
  );
}

export function AssistantMessage({
  message,
  agentId,
  agentName,
}: {
  readonly message: ChatMessage;
  readonly agentId: AgentId;
  readonly agentName: string;
}) {
  const visual = AGENT_VISUALS[agentId];
  const Icon = visual.icon;
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-border',
          visual.softBgClass,
        )}
      >
        <Icon className={cn('size-5', visual.textClass)} />
      </span>
      <article
        className="min-w-0 flex-1 space-y-3 rounded-xl border border-border bg-surface-elevated/60 px-4 py-3"
        aria-busy={message.status === 'streaming'}
      >
        <header className="flex flex-wrap items-center gap-2 text-sm font-medium">
          {agentName}
          {message.mode === 'demo' ? <DemoBadge label="Resposta simulada" /> : null}
        </header>

        {message.tools && message.tools.length > 0 ? (
          <ul className="space-y-1" aria-label="Execução de ferramentas">
            {message.tools.map((tool) => (
              <li
                key={tool.label}
                className="flex items-center gap-2 text-xs text-muted-foreground"
              >
                {tool.status === 'running' ? (
                  <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                ) : (
                  <CircleCheck aria-hidden="true" className="size-3.5 text-success" />
                )}
                {tool.label}
              </li>
            ))}
          </ul>
        ) : null}

        {message.content ? <MarkdownRenderer content={message.content} /> : null}
        {message.status === 'streaming' && !message.content ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 aria-hidden="true" className="size-4 animate-spin" /> Gerando resposta…
          </p>
        ) : null}
        {message.status === 'cancelled' ? (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Square aria-hidden="true" className="size-3" /> Geração cancelada.
          </p>
        ) : null}
        {message.status === 'error' ? (
          <p role="alert" className="flex items-center gap-2 text-sm text-danger">
            <CircleAlert aria-hidden="true" className="size-4" /> {message.error}
          </p>
        ) : null}

        {message.citations && message.citations.length > 0 ? (
          <footer className="border-t border-border pt-3">
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">Fontes</p>
            <ul className="flex flex-wrap gap-2">
              {message.citations.map((citation) => (
                <li key={`${citation.path}:${citation.startLine ?? ''}`}>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-surface px-2 py-1 text-xs text-muted-foreground ring-1 ring-border">
                    <FileText aria-hidden="true" className="size-3.5" />
                    {citation.title}
                    <code className="text-subtle-foreground">{citation.path}</code>
                  </span>
                </li>
              ))}
            </ul>
          </footer>
        ) : null}
      </article>
    </div>
  );
}
