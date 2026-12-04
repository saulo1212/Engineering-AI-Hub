'use client';

import { type AgentId, apiErrorResponseSchema, type Citation } from '@eah/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/lib/api-client';
import { SseParser } from '@/lib/sse';

export interface ToolActivity {
  readonly label: string;
  readonly status: 'running' | 'completed';
}

export interface ChatMessage {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly createdAt: string;
  readonly mode?: 'live' | 'demo';
  readonly status?: 'streaming' | 'completed' | 'cancelled' | 'error';
  readonly tools?: readonly ToolActivity[];
  readonly citations?: readonly Citation[];
  readonly error?: string;
}

interface UseDemoChatOptions {
  readonly projectId: string | undefined;
  readonly agentId: AgentId;
}

async function readStreamError(response: Response): Promise<ApiError> {
  const parsed = apiErrorResponseSchema.safeParse(await response.json().catch(() => null));
  return parsed.success
    ? new ApiError(
        response.status,
        parsed.data.error.code,
        parsed.data.error.message,
        parsed.data.error.correlationId,
      )
    : new ApiError(response.status, 'INTERNAL_ERROR', 'Falha ao iniciar a resposta.');
}

function localId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : String(Date.now() + Math.random());
}

/**
 * Client for the demonstration chat stream (POST + SSE). Supports cancellation via
 * AbortController. Messages live in memory only: persistent history is Phase 04.
 */
export function useDemoChat({ projectId, agentId }: UseDemoChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const updateMessage = useCallback((id: string, update: (message: ChatMessage) => ChatMessage) => {
    setMessages((current) =>
      current.map((message) => (message.id === id ? update(message) : message)),
    );
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
  }, []);

  // Changing agent or project starts a new conversation context.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset intentionally runs when the context changes
  useEffect(() => reset(), [agentId, projectId, reset]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    async (text: string) => {
      if (!projectId || isStreaming) return;
      const controller = new AbortController();
      abortRef.current = controller;
      const assistantId = localId();
      const now = new Date().toISOString();
      setMessages((current) => [
        ...current,
        { id: localId(), role: 'user', content: text, createdAt: now },
        {
          id: assistantId,
          role: 'assistant',
          content: '',
          createdAt: now,
          status: 'streaming',
          tools: [],
          citations: [],
        },
      ]);
      setIsStreaming(true);

      try {
        const response = await fetch('/api/v1/demo/chat', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
          body: JSON.stringify({ projectId, agentId, message: text }),
          signal: controller.signal,
        });
        if (!response.ok || !response.body) {
          throw await readStreamError(response);
        }

        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        const parser = new SseParser();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          for (const event of parser.push(value)) {
            switch (event.type) {
              case 'message.started':
                updateMessage(assistantId, (m) => ({ ...m, mode: event.mode }));
                break;
              case 'message.delta':
                updateMessage(assistantId, (m) => ({ ...m, content: m.content + event.delta }));
                break;
              case 'tool.status':
                updateMessage(assistantId, (m) => {
                  const others = (m.tools ?? []).filter((tool) => tool.label !== event.label);
                  return { ...m, tools: [...others, { label: event.label, status: event.status }] };
                });
                break;
              case 'citation':
                updateMessage(assistantId, (m) => ({
                  ...m,
                  citations: [...(m.citations ?? []), event.citation],
                }));
                break;
              case 'message.completed':
                updateMessage(assistantId, (m) => ({ ...m, status: 'completed' }));
                break;
              case 'error':
                updateMessage(assistantId, (m) => ({
                  ...m,
                  status: 'error',
                  error: event.message,
                }));
                break;
            }
          }
        }
        updateMessage(assistantId, (m) =>
          m.status === 'streaming' ? { ...m, status: 'completed' } : m,
        );
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          updateMessage(assistantId, (m) => ({ ...m, status: 'cancelled' }));
        } else {
          const message = error instanceof ApiError ? error.message : 'Falha ao obter a resposta.';
          updateMessage(assistantId, (m) => ({ ...m, status: 'error', error: message }));
        }
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [agentId, isStreaming, projectId, updateMessage],
  );

  return { messages, isStreaming, send, cancel, reset };
}
