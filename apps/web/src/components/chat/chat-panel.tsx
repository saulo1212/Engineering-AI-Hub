'use client';

import type { Agent, Project } from '@eah/contracts';
import { Construction, Layers, MessageSquareDashed, MoreHorizontal, Plus } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { AGENT_VISUALS } from '@/components/agents/agent-visuals';
import { EmptyState } from '@/components/shared/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tooltip } from '@/components/ui/tooltip';
import { useDemoChat } from '@/features/chat/use-demo-chat';
import { cn } from '@/lib/utils';
import { ChatComposer } from './chat-composer';
import { AssistantMessage, UserMessage } from './chat-messages';

interface ChatPanelProps {
  readonly agent: Agent;
  readonly project: Project | undefined;
  readonly userName: string;
  readonly className?: string;
}

export function ChatPanel({ agent, project, userName, className }: ChatPanelProps) {
  const chat = useDemoChat({ projectId: project?.id, agentId: agent.id });
  const visual = AGENT_VISUALS[agent.id];
  const Icon = visual.icon;
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDemo = agent.availability === 'DEMO';
  const canExecute = project?.permissions.includes('agent.execute') ?? false;
  const disabledReason = !project
    ? 'Selecione um projeto'
    : !canExecute
      ? 'Você não possui permissão para executar agentes neste projeto'
      : !isDemo
        ? `${agent.name} disponível a partir da Fase ${String(agent.plannedPhase).padStart(2, '0')}`
        : undefined;

  const lastMessage = chat.messages.at(-1);
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on new content
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [lastMessage?.content, chat.messages.length]);

  return (
    <Card
      className={cn('flex min-h-[32rem] flex-col', className)}
      aria-label={`Conversa com ${agent.name}`}
    >
      <header className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
        <span
          aria-hidden="true"
          className={cn(
            'flex size-10 items-center justify-center rounded-lg ring-1 ring-border',
            visual.softBgClass,
          )}
        >
          <Icon className={cn('size-5', visual.textClass)} />
        </span>
        <div className="flex items-center gap-2">
          <h2 className="font-semibold">{agent.name}</h2>
          {isDemo ? (
            <Badge tone="warning">Demonstração</Badge>
          ) : (
            <Badge tone="neutral">
              Planejado · Fase {String(agent.plannedPhase).padStart(2, '0')}
            </Badge>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Tooltip content="Seleção de contexto (repositórios, documentos e branches) disponível na Fase 04">
            <Button variant="secondary" size="sm" aria-disabled="true">
              <Layers aria-hidden="true" /> Contexto do projeto
            </Button>
          </Tooltip>
          <Button
            variant="secondary"
            size="icon-sm"
            onClick={chat.reset}
            aria-label="Nova conversa"
            disabled={chat.messages.length === 0}
          >
            <Plus aria-hidden="true" />
          </Button>
          <Tooltip content="Mais ações disponíveis em fase futura">
            <Button
              variant="secondary"
              size="icon-sm"
              aria-disabled="true"
              aria-label="Mais ações (indisponível)"
            >
              <MoreHorizontal aria-hidden="true" />
            </Button>
          </Tooltip>
        </div>
      </header>

      <div
        ref={scrollRef}
        className="flex-1 space-y-5 overflow-y-auto px-5 py-5"
        aria-live="polite"
      >
        {chat.messages.length === 0 ? (
          disabledReason ? (
            <EmptyState
              icon={Construction}
              title="Conversa indisponível"
              description={disabledReason}
            />
          ) : (
            <EmptyState
              icon={MessageSquareDashed}
              title={`Converse com o ${agent.name}`}
              description="Modo demonstração: as respostas são roteirizadas, identificadas como simuladas e não consultam fontes reais."
            />
          )
        ) : (
          chat.messages.map((message) =>
            message.role === 'user' ? (
              <UserMessage key={message.id} message={message} userName={userName} />
            ) : (
              <AssistantMessage
                key={message.id}
                message={message}
                agentId={agent.id}
                agentName={agent.name}
              />
            ),
          )
        )}
      </div>

      <div className="border-t border-border p-4">
        <ChatComposer
          disabled={Boolean(disabledReason)}
          {...(disabledReason ? { disabledReason } : {})}
          isStreaming={chat.isStreaming}
          onSend={(message) => void chat.send(message)}
          onCancel={chat.cancel}
        />
      </div>
    </Card>
  );
}
