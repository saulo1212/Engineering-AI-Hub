import { vi } from 'vitest';
import { jsonResponse } from './render';

export interface RecordedRequest {
  readonly method: string;
  readonly path: string;
  readonly body: unknown;
}

type Handler = (request: RecordedRequest) => Response | Promise<Response>;

/** Handler that always answers with the given JSON body. */
export function respond(body: unknown, status = 200): Handler {
  return () => jsonResponse(body, status);
}

/**
 * Stubs `fetch` with handlers keyed by "METHOD /api/v1/path". Unmatched requests fail
 * with 404 so a test never silently depends on an unexpected call.
 */
export function stubApi(routes: Readonly<Record<string, Handler>>) {
  const requests: RecordedRequest[] = [];
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), 'http://localhost');
    const method = (init?.method ?? 'GET').toUpperCase();
    const body: unknown = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
    const request = { method, path: url.pathname, body };
    requests.push(request);
    const handler = routes[`${method} ${url.pathname}`];
    if (!handler) {
      return jsonResponse(
        {
          error: {
            code: 'NOT_FOUND',
            message: 'Recurso não encontrado.',
            correlationId: 'test-not-found',
          },
        },
        404,
      );
    }
    return handler(request);
  });
  vi.stubGlobal('fetch', fetchMock);
  return { requests };
}
