import { describe, expect, it, vi } from 'vitest';
import { SecretValue } from '../credentials.js';
import { ConnectorError } from '../errors.js';
import { createFakeFetch, jsonResponse } from '../testing/fake-fetch.js';
import { GITHUB_API_VERSION, GitHubConnector } from './github-connector.js';

const TOKEN = 'github_pat_synthetic_token_value';
const REPO = { owner: 'eah-sandbox', name: 'sites-diag' };
const API = 'https://api.github.com';

function connector(fake: ReturnType<typeof createFakeFetch>, maxFileBytes?: number) {
  return new GitHubConnector({
    token: new SecretValue(TOKEN),
    ...(maxFileBytes ? { maxFileBytes } : {}),
    http: { fetch: fake.fetch, sleep: vi.fn(async () => undefined) },
  });
}

function repository(id: number, name: string, extra: Record<string, unknown> = {}) {
  return {
    id,
    name,
    full_name: `eah-sandbox/${name}`,
    owner: { login: 'eah-sandbox' },
    description: null,
    html_url: `https://github.com/eah-sandbox/${name}`,
    default_branch: 'main',
    private: true,
    visibility: 'private',
    language: 'TypeScript',
    archived: false,
    ...extra,
  };
}

function commit(sha: string, treeSha = 'tree-sha') {
  return {
    sha,
    html_url: `https://github.com/eah-sandbox/sites-diag/commit/${sha}`,
    commit: {
      message: 'feat: synthetic change',
      author: { name: 'Synthetic Author', date: '2026-12-01T10:00:00Z' },
      tree: { sha: treeSha },
    },
  };
}

async function failure(promise: Promise<unknown>): Promise<ConnectorError> {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(ConnectorError);
  return error as ConnectorError;
}

describe('GitHubConnector', () => {
  it('validates the connection with the pinned API version and a bearer token', async () => {
    const fake = createFakeFetch([() => jsonResponse({ login: 'eah-bot', type: 'User' })]);

    await expect(connector(fake).validateConnection()).resolves.toEqual({
      accountLogin: 'eah-bot',
      accountType: 'User',
    });
    const [request] = fake.requests;
    expect(request?.url.toString()).toBe(`${API}/user`);
    expect(request?.header('authorization')).toBe(`Bearer ${TOKEN}`);
    expect(request?.header('x-github-api-version')).toBe(GITHUB_API_VERSION);
    expect(request?.header('accept')).toBe('application/vnd.github+json');
    expect(request?.header('user-agent')).toBeTruthy();
  });

  it('reports health without throwing and without provider details', async () => {
    const fake = createFakeFetch([
      () => jsonResponse({ message: 'Bad credentials' }, { status: 401 }),
    ]);
    const status = await connector(fake).healthCheck();
    expect(status).toMatchObject({ healthy: false, reason: 'authentication' });
    expect(JSON.stringify(status)).not.toContain('Bad credentials');
  });

  it('never leaks the token through the connector object', () => {
    const subject = connector(createFakeFetch([]));
    expect(JSON.stringify(subject)).not.toContain(TOKEN);
  });

  it('lists repositories across pages up to maxItems', async () => {
    const fake = createFakeFetch([
      () =>
        jsonResponse([repository(1, 'a'), repository(2, 'b', { visibility: 'internal' })], {
          headers: { link: `<${API}/user/repos?sort=full_name&per_page=3&page=2>; rel="next"` },
        }),
      () =>
        jsonResponse([
          repository(3, 'c', { private: false, visibility: undefined }),
          repository(4, 'd'),
        ]),
    ]);

    const repositories = await connector(fake).listRepositories({ maxItems: 3 });

    expect(repositories.map((r) => [r.externalId, r.fullName, r.visibility])).toEqual([
      ['1', 'eah-sandbox/a', 'PRIVATE'],
      ['2', 'eah-sandbox/b', 'INTERNAL'],
      ['3', 'eah-sandbox/c', 'PUBLIC'],
    ]);
    expect(fake.requests[0]?.url.searchParams.get('per_page')).toBe('3');
    expect(fake.requests[1]?.url.searchParams.get('page')).toBe('2');
  });

  it('refuses a pagination link outside the API base URL', async () => {
    const fake = createFakeFetch([
      () =>
        jsonResponse([repository(1, 'a')], {
          headers: { link: '<https://evil.test/user/repos?page=2>; rel="next"' },
        }),
    ]);
    const error = await failure(connector(fake).listRepositories());
    expect(error.kind).toBe('invalid_request');
    expect(fake.requests).toHaveLength(1);
  });

  it('maps branches and commits', async () => {
    const fake = createFakeFetch([
      () => jsonResponse([{ name: 'main', commit: { sha: 'abc' }, protected: true }]),
      () => jsonResponse([commit('c1')]),
    ]);
    const github = connector(fake);

    await expect(github.listBranches(REPO)).resolves.toEqual([
      { name: 'main', headCommitSha: 'abc', protected: true },
    ]);
    await expect(
      github.listCommits(REPO, {
        ref: 'feature/x',
        path: 'docs/a.md',
        since: '2026-12-01T00:00:00Z',
      }),
    ).resolves.toEqual([
      {
        sha: 'c1',
        message: 'feat: synthetic change',
        authorName: 'Synthetic Author',
        authoredAt: '2026-12-01T10:00:00Z',
        url: 'https://github.com/eah-sandbox/sites-diag/commit/c1',
      },
    ]);
    const commitsUrl = fake.requests[1]?.url;
    expect(commitsUrl?.pathname).toBe('/repos/eah-sandbox/sites-diag/commits');
    expect(commitsUrl?.searchParams.get('sha')).toBe('feature/x');
    expect(commitsUrl?.searchParams.get('path')).toBe('docs/a.md');
  });

  it('treats an empty repository (409) as no history and no tree', async () => {
    const empty = () => jsonResponse({ message: 'Git Repository is empty.' }, { status: 409 });
    const fake = createFakeFetch([empty, empty]);
    const github = connector(fake);

    await expect(github.listCommits(REPO)).resolves.toEqual([]);
    const error = await failure(github.listDocuments(REPO, 'main'));
    expect(error.kind).toBe('not_found');
    expect(error.message).toBe('Repository has no commits yet.');
  });

  it('lists documents from the tree of the resolved commit, applying the content policy', async () => {
    const fake = createFakeFetch([
      () => jsonResponse([commit('head-sha', 'tree-123')]),
      () =>
        jsonResponse({
          sha: 'tree-123',
          truncated: false,
          tree: [
            { path: 'README.md', type: 'blob', sha: 's1', size: 10 },
            { path: 'docs', type: 'tree', sha: 's2' },
            { path: 'docs/guide.md', type: 'blob', sha: 's3', size: 20 },
            { path: 'src/main.ts', type: 'blob', sha: 's4', size: 30 },
            { path: 'node_modules/x/README.md', type: 'blob', sha: 's5', size: 5 },
            { path: '.env', type: 'blob', sha: 's6', size: 5 },
          ],
        }),
    ]);

    const tree = await connector(fake).listDocuments(REPO, 'main');

    expect(tree).toEqual({
      ref: 'head-sha',
      entries: [
        { path: 'README.md', sha: 's1', sizeBytes: 10 },
        { path: 'docs/guide.md', sha: 's3', sizeBytes: 20 },
      ],
      excludedCount: 3,
      truncated: false,
    });
    expect(fake.requests[0]?.url.searchParams.get('per_page')).toBe('1');
    expect(fake.requests[1]?.url.pathname).toBe('/repos/eah-sandbox/sites-diag/git/trees/tree-123');
    expect(fake.requests[1]?.url.searchParams.get('recursive')).toBe('1');
  });

  it('propagates tree truncation and excludes secrets from the full tree listing', async () => {
    const fake = createFakeFetch([
      () => jsonResponse([commit('h')]),
      () =>
        jsonResponse({
          sha: 't',
          truncated: true,
          tree: [
            { path: 'src/a.ts', type: 'blob', sha: '1', size: 1 },
            { path: 'certs/key.pem', type: 'blob', sha: '2', size: 1 },
          ],
        }),
    ]);
    const tree = await connector(fake).listTree(REPO, 'main');
    expect(tree.truncated).toBe(true);
    expect(tree.entries.map((e) => e.path)).toEqual(['src/a.ts']);
    expect(tree.excludedCount).toBe(1);
  });

  it('reads a text file, decoding base64 content', async () => {
    const content = '# Guia\n\nConteúdo sintético.\n';
    const fake = createFakeFetch([
      () =>
        jsonResponse({
          type: 'file',
          path: 'docs/guide.md',
          sha: 'blob-1',
          size: Buffer.byteLength(content),
          encoding: 'base64',
          content: Buffer.from(content)
            .toString('base64')
            .replace(/(.{20})/g, '$1\n'),
          html_url: 'https://github.com/eah-sandbox/sites-diag/blob/main/docs/guide.md',
        }),
    ]);

    const file = await connector(fake).readFile(REPO, 'docs/guide.md', 'main');

    expect(file).toMatchObject({ path: 'docs/guide.md', sha: 'blob-1', content, ref: 'main' });
    expect(fake.requests[0]?.url.pathname).toBe(
      '/repos/eah-sandbox/sites-diag/contents/docs/guide.md',
    );
    expect(fake.requests[0]?.url.searchParams.get('ref')).toBe('main');
  });

  it('refuses excluded paths before calling the provider', async () => {
    const fake = createFakeFetch([]);
    for (const path of ['.env', 'config/secrets.yaml', '../etc/passwd']) {
      await failure(connector(fake).readFile(REPO, path, 'main'));
    }
    expect(fake.requests).toHaveLength(0);
  });

  it('refuses directories, oversized and binary files', async () => {
    const directory = createFakeFetch([() => jsonResponse([{ type: 'file', path: 'docs/a.md' }])]);
    expect((await failure(connector(directory).readFile(REPO, 'docs', 'main'))).kind).toBe(
      'invalid_request',
    );

    const large = createFakeFetch([
      () =>
        jsonResponse({
          type: 'file',
          path: 'big.md',
          sha: 's',
          size: 5000,
          encoding: 'none',
          content: '',
        }),
    ]);
    expect((await failure(connector(large, 1024).readFile(REPO, 'big.md', 'main'))).kind).toBe(
      'too_large',
    );

    const binary = createFakeFetch([
      () =>
        jsonResponse({
          type: 'file',
          path: 'img.md',
          sha: 's',
          size: 3,
          encoding: 'base64',
          content: Buffer.from([0x89, 0x00, 0x01]).toString('base64'),
        }),
    ]);
    expect((await failure(connector(binary).readFile(REPO, 'img.md', 'main'))).kind).toBe(
      'invalid_request',
    );
  });

  it('validates repository names and refs before any request', async () => {
    const fake = createFakeFetch([]);
    const github = connector(fake);
    await failure(github.getRepository({ owner: '..', name: 'x' }));
    await failure(github.getRepository({ owner: 'a/b', name: 'x' }));
    await failure(github.listTree(REPO, '../main'));
    await failure(github.listTree(REPO, '-flag'));
    await failure(github.listCommits(REPO, { since: 'yesterday' }));
    expect(fake.requests).toHaveLength(0);
  });

  it('rejects unexpected response shapes as invalid_response', async () => {
    const fake = createFakeFetch([() => jsonResponse({ unexpected: true })]);
    expect((await failure(connector(fake).getRepository(REPO))).kind).toBe('invalid_response');
  });
});
