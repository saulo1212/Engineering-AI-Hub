import { inspect } from 'node:util';
import { describe, expect, it } from 'vitest';
import { EnvCredentialResolver, SecretValue } from './credentials.js';
import { ConnectorError } from './errors.js';

const resolver = new EnvCredentialResolver({
  EAH_SECRET_GITHUB_SANDBOX: '  ghp_synthetic_value  ',
  EAH_SECRET_EMPTY: ' ',
  DATABASE_URL: 'postgresql://user:password@localhost/db',
});

async function failure(promise: Promise<unknown>): Promise<ConnectorError> {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(ConnectorError);
  return error as ConnectorError;
}

describe('EnvCredentialResolver', () => {
  it('resolves EAH_SECRET_* variables, trimmed', async () => {
    const secret = await resolver.resolve({
      secretProvider: 'env',
      secretReference: 'EAH_SECRET_GITHUB_SANDBOX',
    });
    expect(secret.reveal()).toBe('ghp_synthetic_value');
  });

  it('refuses variables outside the EAH_SECRET_ prefix (no access to other secrets)', async () => {
    const error = await failure(
      resolver.resolve({ secretProvider: 'env', secretReference: 'DATABASE_URL' }),
    );
    expect(error.kind).toBe('configuration');
    expect(error.message).not.toContain('postgresql');
  });

  it('refuses malformed names, other providers and missing or blank values', async () => {
    for (const reference of [
      { secretProvider: 'env', secretReference: 'EAH_SECRET_lower' },
      { secretProvider: 'env', secretReference: 'EAH_SECRET_' },
      { secretProvider: 'vault', secretReference: 'EAH_SECRET_GITHUB_SANDBOX' },
      { secretProvider: 'env', secretReference: 'EAH_SECRET_MISSING' },
      { secretProvider: 'env', secretReference: 'EAH_SECRET_EMPTY' },
    ]) {
      expect((await failure(resolver.resolve(reference))).kind).toBe('configuration');
    }
  });
});

describe('SecretValue', () => {
  it('never exposes the value through string conversion, JSON or inspect', () => {
    const secret = new SecretValue('top-secret');
    expect(String(secret)).toBe('[REDACTED]');
    expect(`${secret}`).toBe('[REDACTED]');
    expect(JSON.stringify({ secret })).toBe('{"secret":"[REDACTED]"}');
    expect(inspect({ secret })).not.toContain('top-secret');
    expect(secret.reveal()).toBe('top-secret');
  });
});
