import { createHash } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { RedisService } from '../../infrastructure/redis/redis.service.js';

/** Pending login: what the callback needs to validate the response from the provider. */
export interface OidcTransaction {
  readonly state: string;
  readonly nonce: string;
  readonly codeVerifier: string;
  readonly returnTo: string;
}

/**
 * Server-side storage for pending OIDC logins, keyed by the hash of a random transaction
 * ID that only the browser holds (HttpOnly cookie). `take` is single-use, so a callback
 * cannot be replayed.
 */
export abstract class OidcTransactionStore {
  abstract save(
    transactionId: string,
    transaction: OidcTransaction,
    ttlSeconds: number,
  ): Promise<void>;
  abstract take(transactionId: string): Promise<OidcTransaction | null>;
}

const KEY_PREFIX = 'oidc:tx:';

const transactionSchema = z.object({
  state: z.string().min(1),
  nonce: z.string().min(1),
  codeVerifier: z.string().min(43).max(128),
  returnTo: z.string().startsWith('/'),
});

function keyOf(transactionId: string): string {
  return KEY_PREFIX + createHash('sha256').update(transactionId).digest('hex');
}

@Injectable()
export class RedisOidcTransactionStore extends OidcTransactionStore {
  constructor(private readonly redis: RedisService) {
    super();
  }

  async save(
    transactionId: string,
    transaction: OidcTransaction,
    ttlSeconds: number,
  ): Promise<void> {
    await this.redis.client.set(
      keyOf(transactionId),
      JSON.stringify(transaction),
      'EX',
      ttlSeconds,
    );
  }

  async take(transactionId: string): Promise<OidcTransaction | null> {
    // GETDEL is atomic: two concurrent callbacks cannot both consume the transaction.
    const raw = await this.redis.client.getdel(keyOf(transactionId));
    if (raw === null) {
      return null;
    }
    const parsed = transactionSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  }
}
