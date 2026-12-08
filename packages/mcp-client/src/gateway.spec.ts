import { EnvCredentialResolver } from '@eah/connectors';
import { InMemoryMcpAuditSink, type McpAuditEvent, type McpAuditSink } from './audit.js';
import { McpError } from './errors.js';
import { createMcpGateway, type McpGateway, type McpGatewayOptions } from './gateway.js';
import {
  executionContext,
  MOCK_ENDPOINT,
  mockRegistryConfig,
  ORG_ID,
  OTHER_ORG_ID,
} from './testing/fixtures.js';
import {
  createMockMcpFetch,
  createMockState,
  MOCK_TOKEN,
  type MockServerState,
  PLANTED_SECRET,
} from './testing/mock-mcp-server.js';

const SECRET_ENV = { EAH_SECRET_MOCK_MCP: MOCK_TOKEN };

interface Harness {
  readonly gateway: McpGateway;
  readonly state: MockServerState;
  readonly audit: InMemoryMcpAuditSink;
}

const open: McpGateway[] = [];

function build(
  hashes: Readonly<Record<string, string>>,
  overrides: Partial<McpGatewayOptions> & { state?: MockServerState } = {},
): Harness {
  const state = overrides.state ?? createMockState();
  const audit = new InMemoryMcpAuditSink();
  const gateway = createMcpGateway({
    config: mockRegistryConfig(hashes),
    allowedHosts: ['mcp.mock.internal'],
    resolvers: [new EnvCredentialResolver(SECRET_ENV)],
    audit,
    fetch: createMockMcpFetch(state),
    ...overrides,
  });
  open.push(gateway);
  return { gateway, state, audit };
}

/** Pins every tool the mock offers, as an administrator would after review. */
async function reviewedHashes(): Promise<Record<string, string>> {
  const { gateway } = build({});
  const report = await gateway.discovery.discover(ORG_ID, 'mock');
  return Object.fromEntries(report.tools.map((tool) => [tool.externalName, tool.schemaHash]));
}

function execute(harness: Harness, tool: string, input: unknown, signal?: AbortSignal) {
  return harness.gateway.executor.execute({ context: executionContext(), tool, input }, signal);
}

function finished(audit: InMemoryMcpAuditSink) {
  return audit.events.filter(
    (event): event is Extract<McpAuditEvent, { type: 'mcp.tool.execution.finished' }> =>
      event.type === 'mcp.tool.execution.finished',
  );
}

let hashes: Record<string, string>;

beforeAll(async () => {
  hashes = await reviewedHashes();
});

afterEach(async () => {
  await Promise.all(open.splice(0).map((gateway) => gateway.close()));
});

describe('MCP gateway against the mock server', () => {
  describe('connection', () => {
    it('connects with the resolved bearer credential and advertises no client capabilities', async () => {
      const { gateway, state } = build(hashes);
      const session = await gateway.clients.getSession(ORG_ID, 'mock');
      expect(session.protocolVersion).toBeTruthy();
      expect(session.client.getServerVersion()?.name).toBe('eah-mock-mcp');
      // Sampling, elicitation and roots are never offered to servers.
      expect(state.clientCapabilities).toEqual({});
    });

    it('reuses one session per organization and server', async () => {
      const { gateway } = build(hashes);
      const [first, second] = await Promise.all([
        gateway.clients.getSession(ORG_ID, 'mock'),
        gateway.clients.getSession(ORG_ID, 'mock'),
      ]);
      expect(first).toBe(second);
    });

    it('refuses servers of another organization and unknown servers alike', async () => {
      const { gateway } = build(hashes);
      for (const [org, server] of [
        [OTHER_ORG_ID, 'mock'],
        [ORG_ID, 'unknown'],
      ] as const) {
        await expect(gateway.clients.getSession(org, server)).rejects.toMatchObject({
          kind: 'server_not_approved',
        });
      }
    });

    it('reports a rejected credential as an authentication failure', async () => {
      const { gateway } = build(hashes, {
        resolvers: [new EnvCredentialResolver({ EAH_SECRET_MOCK_MCP: 'wrong-token' })],
      });
      await expect(gateway.clients.getSession(ORG_ID, 'mock')).rejects.toMatchObject({
        kind: 'authentication',
      });
      const health = await gateway.clients.healthCheck(ORG_ID, 'mock');
      expect(health).toMatchObject({ healthy: false, errorKind: 'authentication' });
    });

    it('fails with a configuration error when the secret is missing', async () => {
      const { gateway } = build(hashes, { resolvers: [new EnvCredentialResolver({})] });
      await expect(gateway.clients.getSession(ORG_ID, 'mock')).rejects.toMatchObject({
        kind: 'configuration',
      });
    });

    it('answers health checks with ping', async () => {
      const { gateway } = build(hashes);
      await expect(gateway.clients.healthCheck(ORG_ID, 'mock')).resolves.toMatchObject({
        healthy: true,
      });
    });
  });

  describe('discovery', () => {
    it('classifies offered tools against the registry and audits the run', async () => {
      const { gateway, audit } = build(hashes);
      const report = await gateway.discovery.discover(ORG_ID, 'mock');
      const status = Object.fromEntries(
        report.tools.map((tool) => [tool.externalName, tool.status]),
      );
      expect(status).toMatchObject({
        get_build_status: 'APPROVED',
        search_docs: 'APPROVED',
        delete_resource: 'APPROVED',
      });
      expect(report.missingApprovedTools).toEqual([]);
      expect(audit.events.at(-1)).toMatchObject({
        type: 'mcp.tools.discovered',
        approved: 6,
        pendingReview: 0,
      });
    });

    it('keeps tools never approved in PENDING_REVIEW and never executable', async () => {
      const state = createMockState();
      state.extraTools = 1;
      const { gateway } = build(hashes, { state });
      const report = await gateway.discovery.discover(ORG_ID, 'mock');
      expect(report.tools.find((tool) => tool.externalName === 'extra_0')?.status).toBe(
        'PENDING_REVIEW',
      );
    });

    it('blocks a tool whose schema changed after approval', async () => {
      const harness = build(hashes);
      harness.state.schemaVersion = 2;
      const report = await harness.gateway.discovery.discover(ORG_ID, 'mock');
      expect(report.tools.find((tool) => tool.externalName === 'get_build_status')?.status).toBe(
        'SCHEMA_CHANGED',
      );
      const result = await execute(harness, 'mock.get_build_status', {
        jobName: 'ci',
        branch: 'main',
      });
      expect(result).toMatchObject({ status: 'DENIED', error: { code: 'SCHEMA_CHANGED' } });
      expect(harness.state.calls.some((call) => call.includes('tools/call'))).toBe(false);
    });

    it('reports approved tools the server stopped offering', async () => {
      const config = mockRegistryConfig(hashes);
      const server = config.servers[0];
      if (!server) throw new Error('fixture');
      const extra = {
        ...server.tools[0],
        name: 'mock.gone',
        externalName: 'gone_tool',
      } as (typeof server.tools)[0];
      const { gateway } = build(hashes, {
        config: { ...config, servers: [{ ...server, tools: [...server.tools, extra] }] },
      });
      const report = await gateway.discovery.discover(ORG_ID, 'mock');
      expect(report.missingApprovedTools).toEqual(['mock.gone']);
    });

    it('refuses servers offering more tools than the platform accepts', async () => {
      const state = createMockState();
      state.extraTools = 200;
      const { gateway } = build(hashes, { state });
      await expect(gateway.discovery.discover(ORG_ID, 'mock')).rejects.toMatchObject({
        kind: 'too_large',
      });
    });
  });

  describe('execution', () => {
    it('runs an approved read tool and returns validated structured output', async () => {
      const harness = build(hashes);
      const result = await execute(harness, 'mock.get_build_status', { jobName: 'payments-ci' });
      expect(result).toMatchObject({
        status: 'COMPLETED',
        truncated: false,
        output: { structured: { jobName: 'payments-ci', status: 'SUCCESS', number: 42 } },
      });
      const [started, done] = harness.audit.events.filter((event) =>
        event.type.startsWith('mcp.tool'),
      );
      expect(started).toMatchObject({
        type: 'mcp.tool.execution.started',
        serverId: 'mock',
        policyVersion: 'test-1',
      });
      expect(started && 'inputSha256' in started ? started.inputSha256 : '').toMatch(
        /^[a-f0-9]{64}$/,
      );
      expect(done).toMatchObject({ type: 'mcp.tool.execution.finished', status: 'COMPLETED' });
      // Audit carries no arguments or output.
      expect(JSON.stringify(harness.audit.events)).not.toContain('payments-ci');
    });

    it('redacts secrets and drops binary content from results', async () => {
      const harness = build(hashes);
      const result = await execute(harness, 'mock.search_docs', { query: 'deploy' });
      expect(result.status).toBe('COMPLETED');
      const text = result.output?.text.join('\n') ?? '';
      expect(text).not.toContain(PLANTED_SECRET);
      expect(text).not.toContain('hunter22');
      expect(text).toContain('[REDACTED]');
      expect(result.warnings).toContain('UNSUPPORTED_CONTENT_DROPPED');
    });

    it('rejects invalid input before anything is sent to the server', async () => {
      const harness = build(hashes);
      const result = await execute(harness, 'mock.get_build_status', { jobName: 'ci', extra: '1' });
      expect(result).toMatchObject({ status: 'FAILED', error: { code: 'INVALID_INPUT' } });
      expect(harness.state.calls.some((call) => call.includes('tools/call'))).toBe(false);
      expect(
        harness.audit.events.some((event) => event.type === 'mcp.tool.execution.started'),
      ).toBe(false);
    });

    it('denies write tools without ever calling the server', async () => {
      const harness = build(hashes);
      const result = await execute(harness, 'mock.delete_resource', { id: 'prod-db' });
      expect(result).toMatchObject({ status: 'DENIED', error: { code: 'OPERATION_NOT_ALLOWED' } });
      expect(harness.state.calls).not.toContain('delete_resource:executed');
      expect(harness.state.calls).toHaveLength(0);
      expect(finished(harness.audit)[0]).toMatchObject({
        status: 'DENIED',
        reasonCode: 'OPERATION_NOT_ALLOWED',
      });
    });

    it('denies tools that are not in the registry', async () => {
      const harness = build(hashes);
      const result = await execute(harness, 'mock.extra_0', {});
      expect(result).toMatchObject({ status: 'DENIED', error: { code: 'TOOL_NOT_APPROVED' } });
    });

    it('enforces the tool timeout', async () => {
      const harness = build(hashes);
      const result = await execute(harness, 'mock.slow_operation', { delayMs: 2_000 });
      expect(result).toMatchObject({
        status: 'TIMED_OUT',
        error: { code: 'TIMEOUT', retryable: true },
      });
      expect(result.durationMs).toBeLessThan(1_500);
    });

    it('honours cancellation by the caller', async () => {
      const harness = build(hashes);
      const controller = new AbortController();
      setTimeout(() => controller.abort(), 50);
      const result = await execute(
        harness,
        'mock.slow_operation',
        { delayMs: 250 },
        controller.signal,
      );
      expect(result.status).toBe('CANCELLED');
    });

    it('truncates text beyond the tool result limit', async () => {
      const harness = build(hashes);
      const result = await execute(harness, 'mock.large_output', { sizeBytes: 5_000 });
      expect(result).toMatchObject({ status: 'COMPLETED', truncated: true, resultBytes: 1_000 });
      expect(result.warnings).toContain('RESULT_TRUNCATED');
    });

    it('fails responses beyond the transport size cap', async () => {
      const harness = build(hashes, { maxResponseBytes: 64 * 1024 });
      const result = await execute(harness, 'mock.large_output', { sizeBytes: 200_000 });
      expect(result).toMatchObject({ status: 'FAILED', error: { code: 'RESULT_TOO_LARGE' } });
      // Fails fast instead of waiting for the tool timeout, and the next call reconnects.
      expect(result.durationMs).toBeLessThan(1_000);
      const next = await execute(harness, 'mock.get_build_status', { jobName: 'ci' });
      expect(next.status).toBe('COMPLETED');
    });

    it('fails streamed (SSE) responses beyond the transport size cap', async () => {
      const state = createMockState();
      state.streamResponses = true;
      const harness = build(hashes, { maxResponseBytes: 64 * 1024, state });
      const ok = await execute(harness, 'mock.get_build_status', { jobName: 'ci' });
      expect(ok.status).toBe('COMPLETED');
      const result = await execute(harness, 'mock.large_output', { sizeBytes: 200_000 });
      expect(result).toMatchObject({ status: 'FAILED', error: { code: 'RESULT_TOO_LARGE' } });
      // Fails fast instead of waiting for the tool timeout, and the next call reconnects.
      expect(result.durationMs).toBeLessThan(1_000);
      const next = await execute(harness, 'mock.get_build_status', { jobName: 'ci' });
      expect(next.status).toBe('COMPLETED');
    });

    it('reports tool-level errors with sanitized content', async () => {
      const harness = build(hashes);
      const result = await execute(harness, 'mock.failing_tool', {});
      expect(result).toMatchObject({
        status: 'FAILED',
        error: { code: 'TOOL_ERROR' },
        output: { text: ['Synthetic failure.'] },
      });
    });

    it('does not call the tool when the start cannot be audited (fail-closed)', async () => {
      const failing: McpAuditSink = {
        record: async (event) => {
          if (event.type === 'mcp.tool.execution.started') throw new Error('database down');
        },
      };
      const state = createMockState();
      const { gateway } = build(hashes, { audit: failing, state });
      const result = await gateway.executor.execute({
        context: executionContext(),
        tool: 'mock.get_build_status',
        input: { jobName: 'ci' },
      });
      expect(result).toMatchObject({ status: 'FAILED', error: { code: 'AUDIT_UNAVAILABLE' } });
      expect(state.calls.some((call) => call.includes('tools/call'))).toBe(false);
    });

    it('returns the result flagged when only the outcome audit fails', async () => {
      const failing: McpAuditSink = {
        record: async (event) => {
          if (event.type === 'mcp.tool.execution.finished') throw new Error('database down');
        },
      };
      const { gateway } = build(hashes, { audit: failing });
      const result = await gateway.executor.execute({
        context: executionContext(),
        tool: 'mock.get_build_status',
        input: { jobName: 'ci' },
      });
      expect(result.status).toBe('COMPLETED');
      expect(result.warnings).toContain('AUDIT_OUTCOME_NOT_RECORDED');
    });

    it('never echoes server or credential text in errors', async () => {
      const { gateway } = build(hashes, {
        resolvers: [new EnvCredentialResolver({ EAH_SECRET_MOCK_MCP: 'wrong-token' })],
      });
      const result = await gateway.executor.execute({
        context: executionContext(),
        tool: 'mock.get_build_status',
        input: { jobName: 'ci' },
      });
      expect(result).toMatchObject({ status: 'FAILED', error: { code: 'AUTHENTICATION_FAILED' } });
      expect(JSON.stringify(result)).not.toMatch(/wrong-token|unauthorized/i);
    });
  });

  it('refuses requests the transport would send outside the endpoint', async () => {
    const { gateway } = build(hashes, {
      fetch: async () => {
        throw new McpError('forbidden_destination', 'blocked');
      },
    });
    await expect(gateway.clients.getSession(ORG_ID, 'mock')).rejects.toMatchObject({
      kind: 'forbidden_destination',
    });
    expect(MOCK_ENDPOINT.startsWith('https://')).toBe(true);
  });
});
