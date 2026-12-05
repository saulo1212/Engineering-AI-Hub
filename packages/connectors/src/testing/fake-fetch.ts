import type { FetchFn } from '../http/http-client.js';

export interface RecordedRequest {
  readonly url: URL;
  readonly init: RequestInit;
  header(name: string): string | undefined;
}

type Responder = (request: RecordedRequest) => Response | Promise<Response>;

/**
 * Test double for `fetch`: answers queued responses in order and records every
 * request. Throwing responders simulate network failures. Test-only module.
 */
export function createFakeFetch(responders: Responder[]) {
  const requests: RecordedRequest[] = [];
  const queue = [...responders];
  const fetchFn: FetchFn = async (url, init) => {
    const headers = new Headers(init.headers);
    const request: RecordedRequest = {
      url,
      init,
      header: (name) => headers.get(name) ?? undefined,
    };
    requests.push(request);
    const next = queue.shift();
    if (!next) throw new Error(`Unexpected request: ${url.toString()}`);
    return next(request);
  };
  return { fetch: fetchFn, requests, pending: () => queue.length };
}

export function jsonResponse(
  body: unknown,
  init: { status?: number; headers?: Record<string, string> } = {},
): Response {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { 'content-type': 'application/json', ...init.headers },
  });
}
