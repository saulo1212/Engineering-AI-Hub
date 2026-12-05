import type { AuditResult } from '@eah/database';
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../infrastructure/prisma/prisma.service.js';

export interface AuditEntry {
  readonly action: string;
  readonly result: AuditResult;
  readonly resourceType: string;
  readonly correlationId: string;
  readonly resourceId?: string;
  readonly userId?: string;
  readonly organizationId?: string;
  readonly projectId?: string;
  /** Non-sensitive context only. Never credentials, tokens, prompts or personal data. */
  readonly metadata?: Readonly<Record<string, string | number | boolean>>;
}

/** Port for the append-only audit trail. */
export abstract class AuditSink {
  abstract record(entry: AuditEntry): Promise<void>;
}

@Injectable()
export class PrismaAuditSink extends AuditSink {
  private readonly logger = new Logger(PrismaAuditSink.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  /**
   * Fail-open by design for the Phase 01 events (login, logout, access denials):
   * a database outage must not lock users out or turn a denial into a 500 (ADR-0024).
   * The whole sanitized entry goes to the structured error log, so the event can be
   * reconstructed from the logs. Privileged writes introduced later must fail closed.
   */
  async record(entry: AuditEntry): Promise<void> {
    try {
      await this.prisma.client.auditEvent.create({
        data: {
          action: entry.action,
          result: entry.result,
          resourceType: entry.resourceType,
          resourceId: entry.resourceId ?? null,
          correlationId: entry.correlationId,
          userId: entry.userId ?? null,
          organizationId: entry.organizationId ?? null,
          projectId: entry.projectId ?? null,
          metadata: entry.metadata ?? {},
        },
      });
    } catch (error) {
      // AuditEntry carries only non-sensitive fields (see `metadata`), so it is safe to log.
      this.logger.error(
        { err: error, correlationId: entry.correlationId, auditEntry: entry },
        'Failed to persist audit event',
      );
    }
  }
}
