import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { AppConfig } from '../config/app-config.js';
import { type SessionRecord, SessionStore } from './session.store.js';

const TOKEN_BYTES = 32;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export interface IssuedSession {
  readonly token: string;
  readonly record: SessionRecord;
}

export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class SessionService {
  constructor(
    private readonly store: SessionStore,
    private readonly config: AppConfig,
  ) {}

  /** Issues a brand-new session (prevents session fixation: tokens are never reused). */
  async issue(userId: string, now: Date = new Date()): Promise<IssuedSession> {
    const ttlSeconds = this.config.env.SESSION_TTL_SECONDS;
    const token = randomBytes(TOKEN_BYTES).toString('base64url');
    const record: SessionRecord = {
      sessionId: randomUUID(),
      userId,
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + ttlSeconds * 1000).toISOString(),
    };
    await this.store.save(hashSessionToken(token), record, ttlSeconds);
    return { token, record };
  }

  async resolve(token: string | undefined, now: Date = new Date()): Promise<SessionRecord | null> {
    if (!token || !TOKEN_PATTERN.test(token)) {
      return null;
    }
    const tokenHash = hashSessionToken(token);
    const record = await this.store.find(tokenHash);
    if (!record) {
      return null;
    }
    if (Date.parse(record.expiresAt) <= now.getTime()) {
      await this.store.delete(tokenHash);
      return null;
    }
    return record;
  }

  async revoke(token: string | undefined): Promise<void> {
    if (token && TOKEN_PATTERN.test(token)) {
      await this.store.delete(hashSessionToken(token));
    }
  }

  cookieOptions() {
    const { NODE_ENV, SESSION_TTL_SECONDS } = this.config.env;
    return {
      httpOnly: true,
      secure: NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
      maxAge: SESSION_TTL_SECONDS * 1000,
    };
  }
}
