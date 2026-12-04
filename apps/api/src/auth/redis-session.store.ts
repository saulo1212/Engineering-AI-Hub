import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { RedisService } from '../infrastructure/redis/redis.service.js';
import { type SessionRecord, SessionStore } from './session.store.js';

const KEY_PREFIX = 'session:';

const sessionRecordSchema = z.object({
  sessionId: z.string(),
  userId: z.uuid(),
  createdAt: z.string(),
  expiresAt: z.string(),
});

@Injectable()
export class RedisSessionStore extends SessionStore {
  constructor(private readonly redis: RedisService) {
    super();
  }

  async save(tokenHash: string, record: SessionRecord, ttlSeconds: number): Promise<void> {
    await this.redis.client.set(KEY_PREFIX + tokenHash, JSON.stringify(record), 'EX', ttlSeconds);
  }

  async find(tokenHash: string): Promise<SessionRecord | null> {
    const raw = await this.redis.client.get(KEY_PREFIX + tokenHash);
    if (raw === null) {
      return null;
    }
    // Stored data is still validated: never trust deserialized state blindly.
    const parsed = sessionRecordSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  }

  async delete(tokenHash: string): Promise<void> {
    await this.redis.client.del(KEY_PREFIX + tokenHash);
  }
}
