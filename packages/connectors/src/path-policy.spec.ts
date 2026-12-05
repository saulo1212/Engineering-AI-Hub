import { describe, expect, it } from 'vitest';
import { ConnectorError } from './errors.js';
import { assertPathAllowed, isDocumentPath, isPathAllowed } from './path-policy.js';

describe('path policy', () => {
  it('allows regular source and documentation files', () => {
    for (const path of ['README.md', 'docs/architecture.md', 'src/app/main.ts', 'env.ts']) {
      expect(isPathAllowed(path)).toBe(true);
    }
  });

  it('excludes secrets, keys, dependencies and build output', () => {
    for (const path of [
      '.env',
      'apps/api/.env.local',
      '.env.example',
      'certs/server.pem',
      'deploy/tls.KEY',
      'home/.ssh/id_ed25519',
      '.npmrc',
      'config/credentials.json',
      'infra/terraform.tfstate',
      'node_modules/lib/README.md',
      'apps/web/.next/server.js',
      'packages/x/dist/index.js',
      '.git/config',
    ]) {
      expect(isPathAllowed(path), path).toBe(false);
    }
  });

  it('rejects traversal, absolute and malformed paths', () => {
    for (const path of [
      '',
      '/etc/passwd',
      '../secret',
      'docs/../../x',
      'a//b',
      'a\\b',
      'a\u0000b',
    ]) {
      expect(() => assertPathAllowed(path), JSON.stringify(path)).toThrow(ConnectorError);
    }
  });

  it('reports excluded paths as forbidden_path', () => {
    try {
      assertPathAllowed('.env');
      expect.unreachable();
    } catch (error) {
      expect((error as ConnectorError).kind).toBe('forbidden_path');
    }
  });

  it('recognizes Markdown documents only outside excluded locations', () => {
    expect(isDocumentPath('docs/guide.md')).toBe(true);
    expect(isDocumentPath('docs/page.MDX')).toBe(true);
    expect(isDocumentPath('src/index.ts')).toBe(false);
    expect(isDocumentPath('node_modules/pkg/README.md')).toBe(false);
  });
});
