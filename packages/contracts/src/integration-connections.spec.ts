import { describe, expect, it } from 'vitest';
import {
  createConnectionRequestSchema,
  rotateCredentialRequestSchema,
} from './integration-connections.js';

const valid = {
  provider: 'GITHUB',
  name: 'GitHub sandbox',
  credential: { secretProvider: 'env', secretReference: 'EAH_SECRET_GITHUB_SANDBOX' },
};

describe('createConnectionRequestSchema', () => {
  it('accepts a GitHub connection with an environment credential reference', () => {
    expect(createConnectionRequestSchema.parse(valid)).toEqual(valid);
    expect(
      createConnectionRequestSchema.parse({ ...valid, baseUrl: 'https://ghe.example.com/api/v3' })
        .baseUrl,
    ).toBe('https://ghe.example.com/api/v3');
  });

  it('only accepts references with the EAH_SECRET_ prefix, never values', () => {
    for (const secretReference of [
      'DATABASE_URL',
      'OIDC_CLIENT_SECRET',
      'eah_secret_lower',
      'ghp_0123456789abcdef',
      'EAH_SECRET_',
    ]) {
      const result = createConnectionRequestSchema.safeParse({
        ...valid,
        credential: { secretProvider: 'env', secretReference },
      });
      expect(result.success, secretReference).toBe(false);
    }
    expect(
      createConnectionRequestSchema.safeParse({
        ...valid,
        credential: { secretProvider: 'vault', secretReference: 'EAH_SECRET_X' },
      }).success,
    ).toBe(false);
  });

  it('rejects base URLs that are not plain HTTPS host URLs', () => {
    for (const baseUrl of [
      'http://api.github.com',
      'https://169.254.169.254',
      'https://localhost',
      'https://user:pass@api.github.com',
      'https://api.github.com/?redirect=x',
      'https://api.github.com/#fragment',
      'file:///etc/passwd',
    ]) {
      expect(createConnectionRequestSchema.safeParse({ ...valid, baseUrl }).success, baseUrl).toBe(
        false,
      );
    }
  });

  it('accepts only supported providers', () => {
    expect(createConnectionRequestSchema.safeParse({ ...valid, provider: 'JIRA' }).success).toBe(
      false,
    );
  });
});

describe('rotateCredentialRequestSchema', () => {
  it('requires a valid reference', () => {
    expect(rotateCredentialRequestSchema.safeParse({ credential: valid.credential }).success).toBe(
      true,
    );
    expect(rotateCredentialRequestSchema.safeParse({}).success).toBe(false);
  });
});
