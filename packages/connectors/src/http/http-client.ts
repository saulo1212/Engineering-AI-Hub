import { ConnectorError } from '../errors.js';

export type FetchFn = (input: URL, init: RequestInit) => Promise<Response>;
export type SleepFn = (ms: number, signal?: AbortSignal) => Promise<void>;

export interface HttpClientOptions {
  /** Every request must stay under this URL (same origin and path prefix). HTTPS only. */
  readonly baseUrl: string;
  readonly defaultHeaders?: Readonly<Record<string, string>>;
  /** Per-attempt timeout. */
  readonly timeoutMs?: number;
  /** Retries after the first attempt, for transient failures and short rate limits. */
  readonly maxRetries?: number;
  /** Longer rate-limit waits fail fast with `rate_limited` instead of blocking a worker. */
  readonly maxRetryWaitMs?: number;
  readonly maxResponseBytes?: number;
  readonly fetch?: FetchFn;
  readonly sleep?: SleepFn;
  readonly now?: () => number;
}

export interface HttpRequestOptions {
  readonly query?: Readonly<Record<string, string | number | boolean | undefined>>;
  readonly headers?: Readonly<Record<string, string>>;
  readonly signal?: AbortSignal;
}

export interface HttpResponse {
  readonly status: number;
  readonly headers: Headers;
  readonly body: Uint8Array;
  text(): string;
  json(): unknown;
}

export const HTTP_DEFAULTS = {
  timeoutMs: 10_000,
  maxRetries: 2,
  maxRetryWaitMs: 30_000,
  maxResponseBytes: 5 * 1024 * 1024,
  backoffBaseMs: 500,
  /** Secondary rate limits without headers: wait at least a minute (GitHub guidance). */
  defaultRateLimitWaitMs: 60_000,
} as const;

const RETRYABLE_STATUSES = new Set([500, 502, 503, 504]);

const defaultSleep: SleepFn = (ms, signal) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new ConnectorError('cancelled', 'Request cancelled.'));
      },
      { once: true },
    );
  });

/**
 * Outbound HTTP for connectors: GET only, HTTPS only, confined to one base URL
 * (SSRF protection — redirects are never followed), bounded in time and size, with
 * retries for transient failures and rate limits. Errors are `ConnectorError`s whose
 * messages never include response bodies or credentials.
 */
export class HttpClient {
  private readonly base: URL;
  private readonly options: Required<
    Omit<HttpClientOptions, 'baseUrl' | 'defaultHeaders' | 'fetch' | 'sleep' | 'now'>
  >;
  private readonly fetchFn: FetchFn;
  private readonly sleep: SleepFn;
  private readonly now: () => number;
  private readonly defaultHeaders: Readonly<Record<string, string>>;

  constructor(options: HttpClientOptions) {
    let base: URL;
    try {
      base = new URL(options.baseUrl);
    } catch {
      throw new ConnectorError('configuration', 'Invalid base URL.');
    }
    if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash) {
      throw new ConnectorError(
        'configuration',
        'Base URL must be HTTPS, without credentials, query or fragment.',
      );
    }
    if (!base.pathname.endsWith('/')) base.pathname = `${base.pathname}/`;
    this.base = base;
    this.options = {
      timeoutMs: options.timeoutMs ?? HTTP_DEFAULTS.timeoutMs,
      maxRetries: options.maxRetries ?? HTTP_DEFAULTS.maxRetries,
      maxRetryWaitMs: options.maxRetryWaitMs ?? HTTP_DEFAULTS.maxRetryWaitMs,
      maxResponseBytes: options.maxResponseBytes ?? HTTP_DEFAULTS.maxResponseBytes,
    };
    this.fetchFn = options.fetch ?? ((input, init) => fetch(input, init));
    this.sleep = options.sleep ?? defaultSleep;
    this.now = options.now ?? Date.now;
    this.defaultHeaders = options.defaultHeaders ?? {};
  }

  /** Resolves a relative path (or an absolute URL, e.g. a pagination link) inside the base URL. */
  resolve(pathOrUrl: string, query?: HttpRequestOptions['query']): URL {
    const relative = pathOrUrl.startsWith('/') ? pathOrUrl.slice(1) : pathOrUrl;
    const url = new URL(relative, this.base);
    if (url.origin !== this.base.origin || !url.pathname.startsWith(this.base.pathname)) {
      throw new ConnectorError('invalid_request', 'URL outside the integration base URL.');
    }
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
    return url;
  }

  async get(pathOrUrl: string, options: HttpRequestOptions = {}): Promise<HttpResponse> {
    const url = this.resolve(pathOrUrl, options.query);
    const headers = { ...this.defaultHeaders, ...options.headers };

    for (let attempt = 0; ; attempt += 1) {
      const retriesLeft = attempt < this.options.maxRetries;
      let response: Response;
      try {
        response = await this.fetchOnce(url, headers, options.signal);
      } catch (error) {
        const failure = this.toNetworkError(error, options.signal);
        if (failure.retryable && retriesLeft) {
          await this.sleep(this.backoff(attempt), options.signal);
          continue;
        }
        throw failure;
      }

      if (response.status >= 200 && response.status < 300) {
        const body = await this.readBody(response);
        return toHttpResponse(response, body);
      }
      await response.body?.cancel().catch(() => undefined);

      const rateLimitWait = this.rateLimitDelayMs(response);
      if (rateLimitWait !== undefined) {
        if (retriesLeft && rateLimitWait <= this.options.maxRetryWaitMs) {
          await this.sleep(rateLimitWait, options.signal);
          continue;
        }
        throw new ConnectorError('rate_limited', 'Provider rate limit reached.', {
          status: response.status,
          retryAfterMs: rateLimitWait,
        });
      }
      if (RETRYABLE_STATUSES.has(response.status) && retriesLeft) {
        await this.sleep(this.backoff(attempt), options.signal);
        continue;
      }
      throw statusError(response.status);
    }
  }

  private async fetchOnce(
    url: URL,
    headers: Record<string, string>,
    signal: AbortSignal | undefined,
  ): Promise<Response> {
    const timeout = AbortSignal.timeout(this.options.timeoutMs);
    return this.fetchFn(url, {
      method: 'GET',
      headers,
      // Never follow redirects: a 3xx could point outside the allowed base URL.
      redirect: 'manual',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  }

  private toNetworkError(error: unknown, signal: AbortSignal | undefined): ConnectorError {
    if (error instanceof ConnectorError) return error;
    if (signal?.aborted) {
      return new ConnectorError('cancelled', 'Request cancelled.', { cause: error });
    }
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      return new ConnectorError('timeout', 'Provider request timed out.', { cause: error });
    }
    return new ConnectorError('unavailable', 'Provider unreachable.', { cause: error });
  }

  private backoff(attempt: number): number {
    return Math.min(HTTP_DEFAULTS.backoffBaseMs * 2 ** attempt, this.options.maxRetryWaitMs);
  }

  /**
   * Rate-limit signals per the GitHub REST guidance (also common elsewhere):
   * `retry-after` seconds, else `x-ratelimit-remaining: 0` until `x-ratelimit-reset`
   * (epoch seconds), else a bare 429 waits a default minute. A 403 without these
   * signals is a permission problem, not a rate limit.
   */
  private rateLimitDelayMs(response: Response): number | undefined {
    if (response.status !== 429 && response.status !== 403) return undefined;
    const retryAfter = Number(response.headers.get('retry-after'));
    if (response.headers.has('retry-after') && Number.isFinite(retryAfter) && retryAfter >= 0) {
      return retryAfter * 1000;
    }
    const remaining = response.headers.get('x-ratelimit-remaining');
    const reset = Number(response.headers.get('x-ratelimit-reset'));
    if (remaining === '0' && Number.isFinite(reset) && reset > 0) {
      return Math.max(0, reset * 1000 - this.now());
    }
    return response.status === 429 ? HTTP_DEFAULTS.defaultRateLimitWaitMs : undefined;
  }

  private async readBody(response: Response): Promise<Uint8Array> {
    const limit = this.options.maxResponseBytes;
    const declared = Number(response.headers.get('content-length'));
    if (Number.isFinite(declared) && declared > limit) {
      await response.body?.cancel().catch(() => undefined);
      throw new ConnectorError('too_large', 'Provider response exceeds the size limit.');
    }
    if (!response.body) return new Uint8Array();
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel().catch(() => undefined);
        throw new ConnectorError('too_large', 'Provider response exceeds the size limit.');
      }
      chunks.push(value);
    }
    const body = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return body;
  }
}

function toHttpResponse(response: Response, body: Uint8Array): HttpResponse {
  const text = () => new TextDecoder().decode(body);
  return {
    status: response.status,
    headers: response.headers,
    body,
    text,
    json: () => {
      try {
        return JSON.parse(text()) as unknown;
      } catch (error) {
        throw new ConnectorError('invalid_response', 'Provider returned invalid JSON.', {
          cause: error,
        });
      }
    },
  };
}

function statusError(status: number): ConnectorError {
  if (status === 401) {
    return new ConnectorError('authentication', 'Provider rejected the credentials.', { status });
  }
  if (status === 403) {
    return new ConnectorError('authorization', 'Credential lacks permission for this resource.', {
      status,
    });
  }
  if (status === 404) {
    return new ConnectorError('not_found', 'Resource not found or not accessible.', { status });
  }
  if (status >= 300 && status < 400) {
    return new ConnectorError('invalid_response', 'Provider redirect not followed.', { status });
  }
  if (status >= 500) {
    return new ConnectorError('unavailable', 'Provider unavailable.', { status });
  }
  return new ConnectorError('invalid_request', 'Provider rejected the request.', { status });
}

/** Extracts the `rel="next"` target from an RFC 8288 `Link` header. */
export function parseNextLink(linkHeader: string | null): string | undefined {
  if (!linkHeader) return undefined;
  for (const part of linkHeader.split(',')) {
    const match = /^\s*<([^>]+)>\s*;(.*)$/.exec(part);
    if (match?.[2] && /\brel="?next"?/.test(match[2])) return match[1];
  }
  return undefined;
}
