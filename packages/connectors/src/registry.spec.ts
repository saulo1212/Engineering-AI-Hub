import { describe, expect, it } from 'vitest';
import { EnvCredentialResolver } from './credentials.js';
import { ConnectorError } from './errors.js';
import { GitHubConnector } from './github/github-connector.js';
import { ConnectorRegistry } from './registry.js';

const registry = new ConnectorRegistry({
  resolvers: [new EnvCredentialResolver({ EAH_SECRET_GITHUB_SANDBOX: 'token' })],
  allowedHosts: ['api.github.com', 'github.corp.example'],
});
const credential = { secretProvider: 'env', secretReference: 'EAH_SECRET_GITHUB_SANDBOX' };

async function kindOf(promise: Promise<unknown>): Promise<string> {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(ConnectorError);
  return (error as ConnectorError).kind;
}

describe('ConnectorRegistry', () => {
  it('builds a GitHub connector for the public API and approved Enterprise hosts', async () => {
    await expect(
      registry.create({ provider: 'GITHUB', baseUrl: null, credential }),
    ).resolves.toBeInstanceOf(GitHubConnector);
    await expect(
      registry.create({
        provider: 'GITHUB',
        baseUrl: 'https://github.corp.example/api/v3',
        credential,
      }),
    ).resolves.toBeInstanceOf(GitHubConnector);
    expect(registry.supportedProviders).toEqual(['GITHUB']);
  });

  it('refuses hosts outside the allowlist and non-HTTPS URLs (SSRF)', async () => {
    for (const baseUrl of [
      'https://169.254.169.254/latest',
      'https://localhost:4000',
      'http://api.github.com',
      'https://api.github.com.evil.test',
    ]) {
      expect(await kindOf(registry.create({ provider: 'GITHUB', baseUrl, credential }))).toBe(
        'configuration',
      );
    }
  });

  it('refuses unknown secret providers', async () => {
    expect(
      await kindOf(
        registry.create({
          provider: 'GITHUB',
          baseUrl: null,
          credential: { secretProvider: 'vault', secretReference: 'x' },
        }),
      ),
    ).toBe('configuration');
  });
});
