'use client';

import { CHAT_MESSAGE_MAX_LENGTH } from '@eah/contracts';
import { zodResolver } from '@hookform/resolvers/zod';
import { Paperclip, SendHorizontal, Square } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';

const composerSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Digite uma pergunta.')
    .max(CHAT_MESSAGE_MAX_LENGTH, `Máximo de ${CHAT_MESSAGE_MAX_LENGTH} caracteres.`),
});
type ComposerValues = z.infer<typeof composerSchema>;

interface ChatComposerProps {
  readonly disabled: boolean;
  readonly disabledReason?: string;
  readonly isStreaming: boolean;
  readonly onSend: (message: string) => void;
  readonly onCancel: () => void;
}

export function ChatComposer({
  disabled,
  disabledReason,
  isStreaming,
  onSend,
  onCancel,
}: ChatComposerProps) {
  const form = useForm<ComposerValues>({
    resolver: zodResolver(composerSchema),
    defaultValues: { message: '' },
  });
  const error = form.formState.errors.message?.message;

  const submit = form.handleSubmit((values) => {
    onSend(values.message);
    form.reset({ message: '' });
  });

  return (
    <form onSubmit={submit} className="space-y-1" aria-label="Enviar mensagem">
      <div className="flex items-end gap-2 rounded-xl border border-border bg-surface-elevated p-2 focus-within:border-primary/70">
        <Tooltip content="Upload de arquivos autorizado será habilitado em fase futura">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-disabled="true"
            aria-label="Anexar arquivo (indisponível)"
          >
            <Paperclip aria-hidden="true" />
          </Button>
        </Tooltip>
        <label htmlFor="chat-message" className="sr-only">
          Mensagem
        </label>
        <textarea
          id="chat-message"
          rows={1}
          disabled={disabled}
          placeholder={
            disabled
              ? (disabledReason ?? 'Indisponível')
              : 'Pergunte sobre o projeto, código, arquiteturas, demandas ou incidentes...'
          }
          className="max-h-40 min-h-9 flex-1 resize-none bg-transparent px-1 py-2 text-sm outline-none placeholder:text-subtle-foreground disabled:cursor-not-allowed"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'chat-message-error' : undefined}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              void submit();
            }
          }}
          {...form.register('message')}
        />
        <span className="hidden pb-2 text-xs text-subtle-foreground sm:inline">
          Ctrl/⌘ + Enter para enviar
        </span>
        {isStreaming ? (
          <Button size="icon" variant="secondary" onClick={onCancel} aria-label="Cancelar geração">
            <Square aria-hidden="true" />
          </Button>
        ) : (
          <Button size="icon" type="submit" disabled={disabled} aria-label="Enviar">
            <SendHorizontal aria-hidden="true" />
          </Button>
        )}
      </div>
      {error ? (
        <p id="chat-message-error" role="alert" className="px-2 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </form>
  );
}
