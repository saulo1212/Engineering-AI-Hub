import { describe, expect, it } from 'vitest';
import { parseEnv } from './parse-env.js';
import { workerEnvSchema } from './worker.js';

const validEnv = {
  NODE_ENV: 'development',
  DATABASE_URL: 'postgresql://user:secret-value@localhost:5432/eah',
  REDIS_URL: 'redis://localhost:6379',
};

describe('workerEnvSchema', () => {
  it('applies defaults, including the integration host allowlist', () => {
    const env = parseEnv(workerEnvSchema, validEnv);
    expect(env.WORKER_CONCURRENCY).toBe(2);
    expect(env.INTEGRATION_ALLOWED_HOSTS).toEqual(['api.github.com']);
  });

  it('requires the database used by synchronization jobs', () => {
    const { DATABASE_URL: _omitted, ...withoutDatabase } = validEnv;
    expect(() => parseEnv(workerEnvSchema, withoutDatabase)).toThrow(/DATABASE_URL/);
  });

  it('accepts only DNS names in the host allowlist', () => {
    expect(() =>
      parseEnv(workerEnvSchema, { ...validEnv, INTEGRATION_ALLOWED_HOSTS: '127.0.0.1' }),
    ).toThrow(/INTEGRATION_ALLOWED_HOSTS/);
  });
});
