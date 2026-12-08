import { McpError } from './errors.js';
import { createGuardedFetch, type FetchFunction } from './guarded-fetch.js';

const ENDPOINT = 'https://mcp.mock.internal/mcp';

function recordingFetch(response: () => Response) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetch: FetchFunction = async (input, init) => {
    calls.push({ url: String(input), ...(init ? { init } : {}) });
    return response();
  };
  return { fetch, calls };
}

async function expectKind(promise: Promise<unknown>, kind: string): Promise<void> {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(McpError);
  expect((error as McpError).kind).toBe(kind);
}

describe('createGuardedFetch', () => {
  it('forwards requests to the endpoint origin with redirects refused', async () => {
    const { fetch, calls } = recordingFetch(() => new Response('{}'));
    const guarded = createGuardedFetch({ endpoint: ENDPOINT, maxResponseBytes: 100, fetch });
    const response = await guarded(ENDPOINT, { method: 'POST', redirect: 'follow' });
    expect(await response.text()).toBe('{}');
    expect(calls[0]?.init?.redirect).toBe('error');
  });

  it.each([
    'https://evil.example.com/mcp',
    'http://mcp.mock.internal/mcp',
    'https://mcp.mock.internal:8443/mcp',
    'https://169.254.169.254/latest/meta-data',
  ])('refuses requests outside the endpoint origin: %s', async (url) => {
    const { fetch, calls } = recordingFetch(() => new Response('{}'));
    const guarded = createGuardedFetch({ endpoint: ENDPOINT, maxResponseBytes: 100, fetch });
    await expectKind(guarded(url), 'forbidden_destination');
    expect(calls).toHaveLength(0);
  });

  it('rejects responses whose declared length exceeds the cap', async () => {
    const { fetch } = recordingFetch(
      () => new Response('x'.repeat(10), { headers: { 'content-length': '500' } }),
    );
    const guarded = createGuardedFetch({ endpoint: ENDPOINT, maxResponseBytes: 100, fetch });
    await expectKind(guarded(ENDPOINT), 'too_large');
  });

  it('fails a JSON body over the cap when it is read, and reports the violation', async () => {
    let violations = 0;
    const { fetch } = recordingFetch(
      () => new Response('x'.repeat(500), { headers: { 'content-type': 'application/json' } }),
    );
    const guarded = createGuardedFetch({
      endpoint: ENDPOINT,
      maxResponseBytes: 100,
      fetch,
      onLimitExceeded: () => {
        violations += 1;
      },
    });
    await expectKind(guarded(ENDPOINT), 'too_large');
    expect(violations).toBe(1);
  });

  it('stops streamed bodies at the cap', async () => {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (let index = 0; index < 5; index += 1) controller.enqueue(new Uint8Array(40));
        controller.close();
      },
    });
    const { fetch } = recordingFetch(
      () => new Response(stream, { headers: { 'content-type': 'text/event-stream' } }),
    );
    const guarded = createGuardedFetch({ endpoint: ENDPOINT, maxResponseBytes: 100, fetch });
    const response = await guarded(ENDPOINT);
    await expectKind(response.arrayBuffer(), 'too_large');
  });
});
