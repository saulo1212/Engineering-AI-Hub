'use client';

import { credentialReferenceInputSchema } from '@eah/contracts';
import { zodResolver } from '@hookform/resolvers/zod';
import { type ReactNode, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/input';
import { useRevokeCredential, useRotateCredential } from '@/hooks/use-integration-connections';
import { ApiError } from '@/lib/api-client';
import { useNotify } from '@/stores/notification-store';
import { CredentialReferenceHint } from './credential-reference-hint';

const rotateFormSchema = z.object({
  secretReference: credentialReferenceInputSchema.shape.secretReference,
});
type RotateFormValues = z.infer<typeof rotateFormSchema>;

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

interface CredentialDialogProps {
  readonly projectId: string;
  readonly connectionId: string;
  readonly trigger: ReactNode;
}

/** Points the connection at another secret reference; the previous one is kept in history. */
export function RotateCredentialDialog({
  projectId,
  connectionId,
  trigger,
}: CredentialDialogProps) {
  const [open, setOpen] = useState(false);
  const notify = useNotify();
  const rotate = useRotateCredential(projectId, connectionId);
  const form = useForm<RotateFormValues>({
    resolver: zodResolver(rotateFormSchema),
    defaultValues: { secretReference: 'EAH_SECRET_' },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await rotate.mutateAsync({ secretProvider: 'env', secretReference: values.secretReference });
      notify({
        tone: 'success',
        title: 'Credencial atualizada',
        description: 'Teste a conexão para validar a nova referência.',
      });
      setOpen(false);
      form.reset();
    } catch {
      // Rendered from the mutation state below.
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          form.reset();
          rotate.reset();
        }
      }}
    >
      {trigger}
      <DialogContent
        title="Atualizar credencial"
        description="A referência anterior é encerrada e preservada no histórico de auditoria."
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field
            id="rotate-secret-reference"
            label="Nova referência da credencial"
            hint={<CredentialReferenceHint />}
            error={
              form.formState.errors.secretReference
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
          {rotate.isError ? (
            <p role="alert" className="text-sm text-danger">
              {errorMessage(rotate.error, 'Falha ao atualizar a credencial.')}
            </p>
          ) : null}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Cancelar</Button>
            </DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Salvando…' : 'Salvar referência'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Revokes the active credential after explicit confirmation; syncs stop until a new one is set. */
export function RevokeCredentialDialog({
  projectId,
  connectionId,
  trigger,
}: CredentialDialogProps) {
  const [open, setOpen] = useState(false);
  const notify = useNotify();
  const revoke = useRevokeCredential(projectId, connectionId);

  const confirm = async () => {
    try {
      await revoke.mutateAsync();
      notify({ tone: 'success', title: 'Credencial revogada' });
      setOpen(false);
    } catch {
      // Rendered from the mutation state below.
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) revoke.reset();
      }}
    >
      {trigger}
      <DialogContent
        title="Revogar credencial?"
        description="A integração deixa de acessar o provedor até que uma nova referência seja configurada. Revogue também o token no provedor."
      >
        {revoke.isError ? (
          <p role="alert" className="text-sm text-danger">
            {errorMessage(revoke.error, 'Falha ao revogar a credencial.')}
          </p>
        ) : null}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancelar</Button>
          </DialogClose>
          <Button variant="danger" onClick={confirm} disabled={revoke.isPending}>
            {revoke.isPending ? 'Revogando…' : 'Revogar credencial'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
