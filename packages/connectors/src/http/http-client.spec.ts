import { describe, expect, it, vi } from 'vitest';
import { ConnectorError } from '../errors.js';
import { createFakeFetch, jsonResponse } from '../testing/fake-fetch.js';
import { HttpClient, type HttpClientOptions, parseNextLink } from './http-client.js';

const BASE = 'https://api.example.test/api/v3';

function client(
  fake: ReturnType<typeof createFakeFetch>,
  options: Partial<HttpClientOptions> = {},
) {
  const sleep = vi.fn(async (_ms: number, _signal?: AbortSignal) => undefined);
  const http = new HttpClient({
    baseUrl: BASE,
    fetch: fake.fetch,
    sleep,
    now: () => 1_000_000,
    ...options,
  });
  return { http, sleep };
}

async function failure(promise: Promise<unknown>): Promise<ConnectorError> {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(ConnectorError);
  return error as ConnectorError;
}

describe('HttpClient', () => {
  it('requires an HTTPS base URL without credentials', () => {
    for (const baseUrl of ['http://api.example.test', 'https://user:pw@api.example.test', 'nope']) {
      expect(() => new HttpClient({ baseUrl })).toThrow(ConnectorError);
    }
  });

  it('stays inside the base URL (SSRF): other origins, paths and traversal are refused', () => {
    const { http } = client(createFakeFetch([]));
    expect(http.resolve('user').toString()).toBe(`${BASE}/user`);
    for (const target of [
      'https://evil.test/api/v3/user',
      'https://api.example.test/other',
      '../../admin',
      '//evil.test/x',
    ]) {
      expect(() => http.resolve(target), target).toThrow(ConnectorError);
    }
  });

  it('sends GET without following redirects, with headers and query', async () => {
    const fake = createFakeFetch([() => jsonResponse({ ok: true })]);
    const { http } = client(fake, { defaultHeaders: { accept: 'application/json' } });

    const response = await http.get('items', { query: { page: 2, skip: undefined } });

    expect(response.json()).toEqual({ ok: true });
    const [request] = fake.requests;
    expect(request?.url.toString()).toBe(`${BASE}/items?page=2`);
    expect(request?.init.method).toBe('GET');
    expect(request?.init.redirect).toBe('manual');
    expect(request?.header('accept')).toBe('application/json');
  });

  it('does not follow a redirect response', async () => {
    const fake = createFakeFetch([
      () => new Response(null, { status: 302, headers: { location: 'https://evil.test/' } }),
    ]);
    const error = await failure(client(fake).http.get('x'));
    expect(error.kind).toBe('invalid_response');
    expect(fake.requests).toHaveLength(1);
  });

  it('maps provider statuses to typed errors without retrying them', async () => {
    const cases: Array<[number, string]> = [
      [401, 'authentication'],
      [403, 'authorization'],
      [404, 'not_found'],
      [422, 'invalid_request'],
    ];
    for (const [status, kind] of cases) {
      const fake = createFakeFetch([() => jsonResponse({ message: 'secret detail' }, { status })]);
      const error = await failure(client(fake).http.get('x'));
      expect(error.kind).toBe(kind);
      expect(error.status).toBe(status);
      expect(error.message).not.toContain('secret detail');
      expect(fake.requests).toHaveLength(1);
    }
  });

  it('retries transient 5xx and network failures with exponential backoff', async () => {
    const fake = createFakeFetch([
      () => new Response(null, { status: 503 }),
      () => {
        throw new TypeError('fetch failed');
      },
      () => jsonResponse([1]),
    ]);
    const { http, sleep } = client(fake);

    await expect(http.get('x').then((r) => r.json())).resolves.toEqual([1]);
    expect(sleep.mock.calls.map(([ms]) => ms)).toEqual([500, 1000]);
  });

  it('gives up after the retry budget', async () => {
    const fake = createFakeFetch([
      () => new Response(null, { status: 502 }),
      () => new Response(null, { status: 502 }),
      () => new Response(null, { status: 502 }),
    ]);
    const error = await failure(client(fake).http.get('x'));
    expect(error.kind).toBe('unavailable');
    expect(error.retryable).toBe(true);
    expect(fake.requests).toHaveLength(3);
  });

  it('waits for retry-after on 429 and then succeeds', async () => {
    const fake = createFakeFetch([
      () => new Response(null, { status: 429, headers: { 'retry-after': '3' } }),
      () => jsonResponse({}),
    ]);
    const { http, sleep } = client(fake);
    await http.get('x');
    expect(sleep).toHaveBeenCalledWith(3000, undefined);
  });

  it('treats 403 with x-ratelimit-remaining: 0 as a rate limit until the reset time', async () => {
    const fake = createFakeFetch([
      () =>
        new Response(null, {
          status: 403,
          headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1010' },
        }),
      () => jsonResponse({}),
    ]);
    const { http, sleep } = client(fake);
    await http.get('x');
    expect(sleep).toHaveBeenCalledWith(10_000, undefined); // (1010 s − 1000 s)
  });

  it('fails fast with rate_limited when the wait exceeds the allowed maximum', async () => {
    const fake = createFakeFetch([
      () =>
        new Response(null, {
          status: 403,
          headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '4600' },
        }),
    ]);
    const { http, sleep } = client(fake);
    const error = await failure(http.get('x'));
    expect(error.kind).toBe('rate_limited');
    expect(error.retryAfterMs).toBe(3_600_000);
    expect(sleep).not.toHaveBeenCalled();
  });

  it('enforces the response size limit (declared and streamed)', async () => {
    const declared = createFakeFetch([
      () => new Response('x', { headers: { 'content-length': '2048' } }),
    ]);
    expect((await failure(client(declared, { maxResponseBytes: 1024 }).http.get('x'))).kind).toBe(
      'too_large',
    );

    const streamed = createFakeFetch([() => new Response('y'.repeat(2048))]);
    expect((await failure(client(streamed, { maxResponseBytes: 1024 }).http.get('x'))).kind).toBe(
      'too_large',
    );
  });

  it('reports timeouts and caller cancellation distinctly', async () => {
    const timeout = createFakeFetch([
      () => {
        throw new DOMException('timed out', 'TimeoutError');
      },
    ]);
    expect((await failure(client(timeout, { maxRetries: 0 }).http.get('x'))).kind).toBe('timeout');

    const controller = new AbortController();
    controller.abort();
    const cancelled = createFakeFetch([
      () => {
        throw new DOMException('aborted', 'AbortError');
      },
    ]);
    const error = await failure(client(cancelled).http.get('x', { signal: controller.signal }));
    expect(error.kind).toBe('cancelled');
    expect(cancelled.requests).toHaveLength(1);
  });
});

describe('parseNextLink', () => {
  it('extracts rel="next" from a Link header', () => {
    const header =
      '<https://api.example.test/api/v3/items?page=1>; rel="prev", <https://api.example.test/api/v3/items?page=3>; rel="next"';
    expect(parseNextLink(header)).toBe('https://api.example.test/api/v3/items?page=3');
    expect(parseNextLink('<https://x.test/?page=1>; rel="prev"')).toBeUndefined();
    expect(parseNextLink(null)).toBeUndefined();
  });
});
