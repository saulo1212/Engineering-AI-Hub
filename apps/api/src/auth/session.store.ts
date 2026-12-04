export interface SessionRecord {
  readonly sessionId: string;
  readonly userId: string;
  readonly createdAt: string;
  readonly expiresAt: string;
}

/**
 * Server-side session storage port. Keys are SHA-256 hashes of the opaque session
 * token, so a storage dump does not reveal usable tokens.
 */
export abstract class SessionStore {
  abstract save(tokenHash: string, record: SessionRecord, ttlSeconds: number): Promise<void>;
  abstract find(tokenHash: string): Promise<SessionRecord | null>;
  abstract delete(tokenHash: string): Promise<void>;
}
