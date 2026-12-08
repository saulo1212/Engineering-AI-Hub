import type { z } from 'zod';
import type {
  BranchSummary,
  CommitListOptions,
  CommitSummary,
  ConnectionInfo,
  ConnectorCallOptions,
  FileContent,
  GitRepositoryConnector,
  HealthStatus,
  ListOptions,
  RepositoryRef,
  RepositorySummary,
  RepositoryTree,
  RepositoryVisibility,
} from '../connector.js';
import type { SecretValue } from '../credentials.js';
import { ConnectorError, isConnectorError } from '../errors.js';
import { HttpClient, type HttpClientOptions, parseNextLink } from '../http/http-client.js';
import { assertPathAllowed, isDocumentPath, isPathAllowed } from '../path-policy.js';
import {
  githubBranchSchema,
  githubCommitSchema,
  githubContentSchema,
  githubRepositorySchema,
  githubTreeSchema,
  githubUserSchema,
} from './github-schemas.js';

export const GITHUB_API_BASE_URL = 'https://api.github.com';
/** Pinned REST API version: supported until 2028-03-10 (docs.github.com, API versions). */
export const GITHUB_API_VERSION = '2022-11-28';

const PAGE_SIZE = 100; // GitHub maximum per_page
const DEFAULT_MAX_ITEMS = 500;
/** Base64 `content` is only returned up to 1 MB by the contents endpoint. */
export const GITHUB_MAX_FILE_BYTES = 1024 * 1024;

const NAME_PATTERN = /^[A-Za-z0-9_.-]{1,100}$/;
const REF_PATTERN = /^[A-Za-z0-9_./-]{1,255}$/;

export interface GitHubConnectorOptions {
  readonly token: SecretValue;
  /** `https://api.github.com` or a GitHub Enterprise Server API URL (`https://host/api/v3`). */
  readonly baseUrl?: string;
  readonly maxFileBytes?: number;
  readonly http?: Omit<HttpClientOptions, 'baseUrl' | 'defaultHeaders'>;
}

/**
 * Read-only GitHub connector (REST API). Authenticates with a token (fine-grained
 * PAT or GitHub App installation token); the token is attached per request and never
 * stored in client configuration or error messages.
 */
export class GitHubConnector implements GitRepositoryConnector {
  readonly provider = 'GITHUB' as const;
  private readonly http: HttpClient;
  private readonly token: SecretValue;
  private readonly maxFileBytes: number;

  constructor(options: GitHubConnectorOptions) {
    this.token = options.token;
    this.maxFileBytes = Math.min(
      options.maxFileBytes ?? GITHUB_MAX_FILE_BYTES,
      GITHUB_MAX_FILE_BYTES,
    );
    this.http = new HttpClient({
      ...options.http,
      baseUrl: options.baseUrl ?? GITHUB_API_BASE_URL,
      defaultHeaders: {
        accept: 'application/vnd.github+json',
        'x-github-api-version': GITHUB_API_VERSION,
        'user-agent': 'engineering-ai-hub-connector',
      },
    });
  }

  async validateConnection(options: ConnectorCallOptions = {}): Promise<ConnectionInfo> {
    const user = await this.getJson('user', githubUserSchema, options);
    return { accountLogin: user.login, accountType: user.type };
  }

  async healthCheck(options: ConnectorCallOptions = {}): Promise<HealthStatus> {
    const checkedAt = new Date().toISOString();
    try {
      await this.validateConnection(options);
      return { healthy: true, checkedAt };
    } catch (error) {
      return {
        healthy: false,
        checkedAt,
        reason: isConnectorError(error) ? error.kind : 'unknown',
      };
    }
  }

  async listRepositories(options: ListOptions = {}): Promise<readonly RepositorySummary[]> {
    const repositories = await this.paginate(
      'user/repos',
      { sort: 'full_name' },
      githubRepositorySchema,
      options,
    );
    return repositories.map(toRepositorySummary);
  }

  async getRepository(
    repository: RepositoryRef,
    options: ConnectorCallOptions = {},
  ): Promise<RepositorySummary> {
    const raw = await this.getJson(repoPath(repository), githubRepositorySchema, options);
    return toRepositorySummary(raw);
  }

  async listBranches(
    repository: RepositoryRef,
    options: ListOptions = {},
  ): Promise<readonly BranchSummary[]> {
    const branches = await this.paginate(
      `${repoPath(repository)}/branches`,
      {},
      githubBranchSchema,
      options,
    );
    return branches.map((branch) => ({
      name: branch.name,
      headCommitSha: branch.commit.sha,
      protected: branch.protected,
    }));
  }

  async listCommits(
    repository: RepositoryRef,
    options: CommitListOptions = {},
  ): Promise<readonly CommitSummary[]> {
    if (options.ref !== undefined) assertRef(options.ref);
    if (options.path !== undefined) assertPathAllowed(options.path);
    if (options.since !== undefined && Number.isNaN(Date.parse(options.since))) {
      throw new ConnectorError('invalid_request', 'Invalid "since" timestamp.');
    }
    try {
      const commits = await this.paginate(
        `${repoPath(repository)}/commits`,
        { sha: options.ref, path: options.path, since: options.since },
        githubCommitSchema,
        options,
      );
      return commits.map(toCommitSummary);
    } catch (error) {
      // A repository without commits has no history, not a failure.
      if (isEmptyRepositoryError(error)) return [];
      throw error;
    }
  }

  async listTree(
    repository: RepositoryRef,
    ref: string,
    options: ConnectorCallOptions = {},
  ): Promise<RepositoryTree> {
    return this.tree(repository, ref, isPathAllowed, options);
  }

  async listDocuments(
    repository: RepositoryRef,
    ref: string,
    options: ConnectorCallOptions = {},
  ): Promise<RepositoryTree> {
    return this.tree(repository, ref, isDocumentPath, options);
  }

  async readFile(
    repository: RepositoryRef,
    path: string,
    ref: string,
    options: ConnectorCallOptions = {},
  ): Promise<FileContent> {
    assertPathAllowed(path);
    assertRef(ref);
    const encodedPath = path.split('/').map(encodeURIComponent).join('/');
    const response = await this.http.get(`${repoPath(repository)}/contents/${encodedPath}`, {
      query: { ref },
      headers: this.authHeaders(),
      ...withSignal(options),
    });
    const body = response.json();
    if (Array.isArray(body)) {
      throw new ConnectorError('invalid_request', 'Path is a directory.');
    }
    const file = parse(githubContentSchema, body);
    if (file.type !== 'file') {
      throw new ConnectorError('invalid_request', 'Path is not a regular file.');
    }
    if (file.size > this.maxFileBytes || file.encoding !== 'base64' || file.content === undefined) {
      throw new ConnectorError('too_large', 'File exceeds the readable size limit.');
    }
    const bytes = Buffer.from(file.content.replace(/\s/g, ''), 'base64');
    if (bytes.includes(0)) {
      throw new ConnectorError('invalid_request', 'Binary files are not read.');
    }
    return {
      path: file.path,
      ref,
      sha: file.sha,
      sizeBytes: file.size,
      content: bytes.toString('utf8'),
      url: file.html_url ?? null,
    };
  }

  /**
   * Resolves the ref to a commit first (branch names may contain slashes, which the
   * trees endpoint cannot take in its path), then reads the recursive tree, so the
   * returned `ref` is an immutable commit SHA suitable for incremental sync.
   */
  private async tree(
    repository: RepositoryRef,
    ref: string,
    include: (path: string) => boolean,
    options: ConnectorCallOptions,
  ): Promise<RepositoryTree> {
    assertRef(ref);
    const [head] = await this.paginate(
      `${repoPath(repository)}/commits`,
      { sha: ref },
      githubCommitSchema,
      { ...options, maxItems: 1 },
    ).catch((error: unknown) => {
      if (isEmptyRepositoryError(error)) {
        throw new ConnectorError('not_found', 'Repository has no commits yet.', { status: 409 });
      }
      throw error;
    });
    if (!head) {
      throw new ConnectorError('not_found', 'Reference not found.');
    }
    const tree = await this.getJson(
      `${repoPath(repository)}/git/trees/${head.commit.tree.sha}`,
      githubTreeSchema,
      options,
      { recursive: 1 },
    );
    const files = tree.tree.filter((entry) => entry.type === 'blob');
    const entries = files
      .filter((entry) => include(entry.path))
      .map((entry) => ({ path: entry.path, sha: entry.sha, sizeBytes: entry.size ?? null }));
    return {
      ref: head.sha,
      entries,
      excludedCount: files.length - entries.length,
      truncated: tree.truncated,
    };
  }

  private async getJson<T>(
    path: string,
    schema: z.ZodType<T>,
    options: ConnectorCallOptions,
    query?: Record<string, string | number | undefined>,
  ): Promise<T> {
    const response = await this.http.get(path, {
      headers: this.authHeaders(),
      ...withSignal(options),
      ...(query ? { query } : {}),
    });
    return parse(schema, response.json());
  }

  /** Follows `Link: rel="next"` (kept inside the base URL by HttpClient) up to `maxItems`. */
  private async paginate<T>(
    path: string,
    query: Record<string, string | number | undefined>,
    schema: z.ZodType<T>,
    options: ListOptions,
  ): Promise<T[]> {
    const maxItems = options.maxItems ?? DEFAULT_MAX_ITEMS;
    const items: T[] = [];
    let next: string | undefined = path;
    let pageQuery: Record<string, string | number | undefined> | undefined = {
      ...query,
      per_page: Math.min(PAGE_SIZE, maxItems),
    };
    while (next && items.length < maxItems) {
      const response = await this.http.get(next, {
        headers: this.authHeaders(),
        ...withSignal(options),
        ...(pageQuery ? { query: pageQuery } : {}),
      });
      const body = response.json();
      if (!Array.isArray(body)) {
        throw new ConnectorError('invalid_response', 'Expected a list from the provider.');
      }
      for (const item of body) {
        if (items.length >= maxItems) break;
        items.push(parse(schema, item));
      }
      next = parseNextLink(response.headers.get('link'));
      pageQuery = undefined; // the next link already carries the query string
    }
    return items;
  }

  private authHeaders(): Record<string, string> {
    return { authorization: `Bearer ${this.token.reveal()}` };
  }
}

function withSignal(options: ConnectorCallOptions): { signal?: AbortSignal } {
  return options.signal ? { signal: options.signal } : {};
}

function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new ConnectorError('invalid_response', 'Unexpected provider response shape.');
  }
  return result.data;
}

function repoPath(repository: RepositoryRef): string {
  for (const part of [repository.owner, repository.name]) {
    if (!NAME_PATTERN.test(part) || part === '.' || part === '..') {
      throw new ConnectorError('invalid_request', 'Invalid repository owner or name.');
    }
  }
  return `repos/${repository.owner}/${repository.name}`;
}

function assertRef(ref: string): void {
  if (
    !REF_PATTERN.test(ref) ||
    ref.startsWith('-') ||
    ref.startsWith('/') ||
    ref.split('/').some((segment) => segment === '' || segment === '.' || segment === '..')
  ) {
    throw new ConnectorError('invalid_request', 'Invalid Git reference.');
  }
}

function toVisibility(raw: z.infer<typeof githubRepositorySchema>): RepositoryVisibility {
  if (raw.visibility === 'internal') return 'INTERNAL';
  if (raw.visibility === 'public') return 'PUBLIC';
  if (raw.visibility === 'private') return 'PRIVATE';
  return raw.private ? 'PRIVATE' : 'PUBLIC';
}

function toRepositorySummary(raw: z.infer<typeof githubRepositorySchema>): RepositorySummary {
  return {
    externalId: String(raw.id),
    owner: raw.owner.login,
    name: raw.name,
    fullName: raw.full_name,
    description: raw.description ?? null,
    url: raw.html_url,
    defaultBranch: raw.default_branch,
    visibility: toVisibility(raw),
    primaryLanguage: raw.language ?? null,
    archived: raw.archived ?? false,
  };
}

function toCommitSummary(raw: z.infer<typeof githubCommitSchema>): CommitSummary {
  return {
    sha: raw.sha,
    message: raw.commit.message,
    authorName: raw.commit.author?.name ?? null,
    authoredAt: raw.commit.author?.date ?? null,
    url: raw.html_url,
  };
}

/** GitHub answers 409 ("Git Repository is empty") to commit listings of a repository without commits. */
function isEmptyRepositoryError(error: unknown): boolean {
  return error instanceof ConnectorError && error.status === 409;
}
