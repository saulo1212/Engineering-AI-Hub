import { EnvCredentialResolver } from '@eah/connectors';
import { InMemoryMcpAuditSink } from './audit.js';
import { createMcpGateway, type McpGateway } from './gateway.js';
import { executionContext, mockRegistryConfig, ORG_ID } from './testing/fixtures.js';
import { createMockState, MOCK_TOKEN, startMockMcpHttpServer } from './testing/mock-mcp-server.js';

/**
 * P02-034: the approved transport (Streamable HTTP) over a real socket and the
 * platform's global fetch, with no injected fetch. Loopback HTTP is allowed here
 * only through the explicit `allowInsecureLoopback` flag.
 */
describe('Streamable HTTP transport over a loopback socket', () => {
  let server: Awaited<ReturnType<typeof startMockMcpHttpServer>>;
  let gateway: McpGateway | undefined;

  beforeAll(async () => {
    server = await startMockMcpHttpServer(createMockState());
  });

  afterEach(async () => {
    await gateway?.close();
    gateway = undefined;
  });

  afterAll(async () => {
    await server.close();
  });

  function buildGateway(hashes: Record<string, string> = {}): McpGateway {
    gateway = createMcpGateway({
      config: mockRegistryConfig(hashes, server.url),
      allowedHosts: ['127.0.0.1'],
      allowInsecureLoopback: true,
      resolvers: [new EnvCredentialResolver({ EAH_SECRET_MOCK_MCP: MOCK_TOKEN })],
      audit: new InMemoryMcpAuditSink(),
    });
    return gateway;
  }

  it('negotiates, discovers, executes and pings through the real transport', async () => {
    const first = buildGateway();
    const report = await first.discovery.discover(ORG_ID, 'mock');
    expect(report.protocolVersion).toBeTruthy();
    expect(report.tools.length).toBeGreaterThanOrEqual(6);
    const hashes = Object.fromEntries(
      report.tools.map((tool) => [tool.externalName, tool.schemaHash]),
    );
    await first.close();

    const pinned = buildGateway(hashes);
    const result = await pinned.executor.execute({
      context: executionContext(),
      tool: 'mock.get_build_status',
      input: { jobName: 'loopback' },
    });
    expect(result).toMatchObject({
      status: 'COMPLETED',
      output: { structured: { jobName: 'loopback', status: 'SUCCESS' } },
    });
    await expect(pinned.clients.healthCheck(ORG_ID, 'mock')).resolves.toMatchObject({
      healthy: true,
    });
  });

  it('reports an unreachable endpoint as unavailable', async () => {
    gateway = createMcpGateway({
      config: mockRegistryConfig({}, 'http://127.0.0.1:1/mcp'),
      allowedHosts: ['127.0.0.1'],
      allowInsecureLoopback: true,
      resolvers: [new EnvCredentialResolver({ EAH_SECRET_MOCK_MCP: MOCK_TOKEN })],
      audit: new InMemoryMcpAuditSink(),
      connectTimeoutMs: 2_000,
    });
    await expect(gateway.clients.getSession(ORG_ID, 'mock')).rejects.toMatchObject({
      kind: 'unavailable',
    });
  });
});
