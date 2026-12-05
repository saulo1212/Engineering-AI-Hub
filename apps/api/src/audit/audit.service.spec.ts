import { Logger } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../infrastructure/prisma/prisma.service.js';
import { type AuditEntry, PrismaAuditSink } from './audit.service.js';

const entry: AuditEntry = {
  action: 'auth.login',
  result: 'DENIED',
  resourceType: 'session',
  correlationId: 'c0ffee00-0000-4000-8000-000000000001',
  metadata: { method: 'oidc', reason: 'not_linked' },
};

function sinkWith(create: (args: unknown) => Promise<unknown>): PrismaAuditSink {
  // Minimal stand-in: the sink only touches client.auditEvent.create.
  const prisma = { client: { auditEvent: { create } } } as unknown as PrismaService;
  return new PrismaAuditSink(prisma);
}

describe('PrismaAuditSink', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('persists the entry with explicit nulls for absent scopes', async () => {
    const create = vi.fn().mockResolvedValue({});
    await sinkWith(create).record(entry);

    expect(create).toHaveBeenCalledWith({
      data: {
        action: 'auth.login',
        result: 'DENIED',
        resourceType: 'session',
        resourceId: null,
        correlationId: entry.correlationId,
        userId: null,
        organizationId: null,
        projectId: null,
        metadata: { method: 'oidc', reason: 'not_linked' },
      },
    });
  });

  it('fails open: a storage error is logged with the full entry and not rethrown (ADR-0024)', async () => {
    const logged = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const failure = new Error('database unavailable');

    await expect(sinkWith(() => Promise.reject(failure)).record(entry)).resolves.toBeUndefined();

    expect(logged).toHaveBeenCalledWith(
      { err: failure, correlationId: entry.correlationId, auditEntry: entry },
      'Failed to persist audit event',
    );
  });
});
