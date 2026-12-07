'use client';

import { type CreateConnectionRequest, createConnectionRequestSchema } from '@eah/contracts';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Field, Input, Textarea } from '@/components/ui/input';
import { useCreateConnection } from '@/hooks/use-integration-connections';
import { ApiError } from '@/lib/api-client';
import { useNotify } from '@/stores/notification-store';
import { CredentialReferenceHint } from './credential-reference-hint';

/** Form values: optional text fields are kept as strings and normalized on submit. */
const formSchema = z.object({
  name: createConnectionRequestSchema.shape.name,
  description: z.string().trim().max(500),
  baseUrl: z.union([z.literal(''), createConnectionRequestSchema.shape.baseUrl.unwrap()]),
  secretReference: createConnectionRequestSchema.shape.credential.shape.secretReference,
});
type FormValues = z.input<typeof formSchema>;

export function toCreateConnectionRequest(
  values: z.output<typeof formSchema>,
): CreateConnectionRequest {
  return {
    provider: 'GITHUB',
    name: values.name,
    ...(values.description ? { description: values.description } : {}),
    ...(values.baseUrl ? { baseUrl: values.baseUrl } : {}),
    credential: { secretProvider: 'env', secretReference: values.secretReference },
  };
}

interface CreateConnectionDialogProps {
  readonly projectId: string;
  readonly trigger: ReactNode;
}

/** Creates a read-only GitHub connection. Only the name of the secret is sent, never its value. */
export function CreateConnectionDialog({ projectId, trigger }: CreateConnectionDialogProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const notify = useNotify();
  const create = useCreateConnection(projectId);
  const form = useForm<FormValues, unknown, z.output<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', description: '', baseUrl: '', secretReference: 'EAH_SECRET_' },
  });
  const errors = form.formState.errors;

  const submit = form.handleSubmit(async (values) => {
    try {
      const connection = await create.mutateAsync(toCreateConnectionRequest(values));
      notify({
        tone: 'success',
        title: 'Integração criada',
        description: 'Teste a conexão para validar a credencial.',
      });
      setOpen(false);
      form.reset();
      router.push(`/integrations/connections/${connection.id}`);
    } catch {
      // The error is rendered from the mutation state below.
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          form.reset();
          create.reset();
        }
      }}
    >
      {trigger}
      <DialogContent
        title="Conectar GitHub"
        description="Acesso somente leitura. Nada é sincronizado até você testar a conexão e selecionar repositórios."
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field
            id="connection-name"
            label="Nome"
            error={errors.name ? 'Informe de 2 a 120 caracteres.' : undefined}
          >
            {(aria) => <Input {...aria} autoComplete="off" {...form.register('name')} />}
          </Field>
          <Field
            id="connection-description"
            label="Descrição"
            optional
            error={errors.description ? 'Máximo de 500 caracteres.' : undefined}
          >
            {(aria) => <Textarea {...aria} {...form.register('description')} />}
          </Field>
          <Field
            id="connection-base-url"
            label="URL da API"
            optional
            hint="Deixe em branco para https://api.github.com. Use HTTPS e um host liberado no servidor."
            error={
              errors.baseUrl
                ? 'Informe uma URL HTTPS sem credenciais, query string ou fragmento.'
                : undefined
            }
          >
            {(aria) => (
              <Input
                {...aria}
                type="url"
                inputMode="url"
                placeholder="https://api.github.com"
                {...form.register('baseUrl')}
              />
            )}
          </Field>
          <Field
            id="connection-secret-reference"
            label="Referência da credencial"
            hint={<CredentialReferenceHint />}
            error={
              errors.secretReference
                ? 'Use uma variável com o prefixo EAH_SECRET_ (A–Z, 0–9 e _).'
                : undefined
            }
          >
            {(aria) => (
              <Input
                {...aria}
                autoComplete="off"
                spellCheck={false}
                className="font-mono"
                {...form.register('secretReference')}
              />
            )}
          </Field>
          {create.isError ? (
            <p role="alert" className="text-sm text-danger">
              {create.error instanceof ApiError
                ? create.error.message
                : 'Falha ao criar a integração.'}
            </p>
          ) : null}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Cancelar</Button>
            </DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Criando…' : 'Criar integração'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
