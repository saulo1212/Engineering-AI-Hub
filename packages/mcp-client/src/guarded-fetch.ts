import { McpError } from './errors.js';

export type FetchFunction = (input: string | URL, init?: RequestInit) => Promise<Response>;

export interface GuardedFetchOptions {
  /** Approved server endpoint; every request must stay on its origin. */
  readonly endpoint: string;
  /** Cap on the bytes of each response body (JSON or SSE stream). */
  readonly maxResponseBytes: number;
  /** Underlying fetch; defaults to the global one. Injected in tests. */
  readonly fetch?: FetchFunction;
  /**
   * Called when a response breaks the size cap. A streamed (SSE) body fails
   * inside the transport, which reports it only as a missing answer; the caller
   * uses this signal to tell an oversized result from a timeout.
   */
  readonly onLimitExceeded?: () => void;
}

/**
 * Fetch used by the MCP transport (§50 Network Security):
 * - confines requests to the approved endpoint origin (no OAuth discovery hops,
 *   no server-supplied URLs);
 * - refuses redirects;
 * - caps the size of every response body: JSON bodies are read here and fail
 *   the request; SSE streams are cut when they cross the cap.
 */
export function createGuardedFetch(options: GuardedFetchOptions): FetchFunction {
  const allowedOrigin = new URL(options.endpoint).origin;
  const inner = options.fetch ?? globalThis.fetch.bind(globalThis);

  return async (input, init) => {
    const target = new URL(input);
    if (target.origin !== allowedOrigin) {
      throw new McpError('forbidden_destination', 'Request outside the approved MCP endpoint.');
    }
    const response = await inner(target, { ...init, redirect: 'error' });

    const tooLarge = () => {
      options.onLimitExceeded?.();
      return new McpError('too_large', 'MCP response exceeds the size limit.');
    };

    const declared = Number(response.headers.get('content-length'));
    if (Number.isFinite(declared) && declared > options.maxResponseBytes) {
      await response.body?.cancel();
      throw tooLarge();
    }
    if (!response.body) return response;

    const responseInit = {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    };
    const isStream = (response.headers.get('content-type') ?? '').includes('text/event-stream');
    if (!isStream) {
      return new Response(
        await readBounded(response.body, options.maxResponseBytes, tooLarge),
        responseInit,
      );
    }
    return new Response(
      limitStream(response.body, options.maxResponseBytes, tooLarge),
      responseInit,
    );
  };
}

async function readBounded(
  body: ReadableStream<Uint8Array>,
  maxBytes: number,
  tooLarge: () => McpError,
): Promise<Uint8Array> {
  const chunks: Uint8Array[] = [];
  let received = 0;
  const reader = body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      throw tooLarge();
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

function limitStream(
  body: ReadableStream<Uint8Array>,
  maxBytes: number,
  tooLarge: () => McpError,
): ReadableStream<Uint8Array> {
  let received = 0;
  return body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        received += chunk.byteLength;
        if (received > maxBytes) {
          controller.error(tooLarge());
          return;
        }
        controller.enqueue(chunk);
      },
    }),
  );
}
