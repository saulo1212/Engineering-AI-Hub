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
   * Audit failures are logged with the correlation ID but do not fail the user
   * operation. TODO(P01-144): revisit fail-open vs fail-closed in the security review.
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
      this.logger.error(
        { err: error, correlationId: entry.correlationId, action: entry.action },
        'Failed to persist audit event',
      );
    }
  }
}
