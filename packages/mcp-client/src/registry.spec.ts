import { McpError } from './errors.js';
import { McpRegistry } from './registry.js';
import { approvedTool, MOCK_ENDPOINT, mockRegistryConfig } from './testing/fixtures.js';

const HOSTS = { allowedHosts: ['mcp.mock.internal'] };

function expectConfigError(build: () => unknown, message: RegExp): void {
  try {
    build();
    expect.unreachable('expected a configuration error');
  } catch (error) {
    expect(error).toBeInstanceOf(McpError);
    expect((error as McpError).kind).toBe('configuration');
    expect((error as McpError).message).toMatch(message);
  }
}

function withEndpoint(endpoint: string) {
  return mockRegistryConfig({}, endpoint);
}

describe('McpRegistry', () => {
  it('indexes approved servers and tools by internal name', () => {
    const registry = new McpRegistry(mockRegistryConfig(), HOSTS);
    expect(registry.policyVersion).toBe('test-1');
    expect(registry.findServer('mock')?.endpoint).toBe(MOCK_ENDPOINT);
    expect(registry.findTool('mock.search_docs')?.tool.externalName).toBe('search_docs');
    expect(registry.findTool('mock.unknown')).toBeUndefined();
  });

  it('rejects invalid configuration without echoing values', () => {
    const config = mockRegistryConfig();
    const broken = { ...config, servers: [{ ...config.servers[0], transport: 'STDIO' }] };
    expectConfigError(() => new McpRegistry(broken as never, HOSTS), /servers\.0\.transport/);
  });

  it('requires HTTPS endpoints on approved hosts', () => {
    expectConfigError(
      () => new McpRegistry(withEndpoint('http://mcp.mock.internal/mcp'), HOSTS),
      /must use HTTPS/,
    );
    expectConfigError(
      () => new McpRegistry(withEndpoint('https://evil.example.com/mcp'), HOSTS),
      /not in the approved list/,
    );
    expectConfigError(
      () => new McpRegistry(withEndpoint('https://user:pass@mcp.mock.internal/mcp'), HOSTS),
      /must not embed credentials/,
    );
  });

  it('accepts loopback HTTP only when explicitly allowed', () => {
    const config = withEndpoint('http://127.0.0.1:4100/mcp');
    expectConfigError(() => new McpRegistry(config, { allowedHosts: ['127.0.0.1'] }), /HTTPS/);
    expect(
      () => new McpRegistry(config, { allowedHosts: ['127.0.0.1'], allowInsecureLoopback: true }),
    ).not.toThrow();
    expectConfigError(
      () =>
        new McpRegistry(withEndpoint('http://10.0.0.5/mcp'), {
          allowedHosts: ['10.0.0.5'],
          allowInsecureLoopback: true,
        }),
      /HTTPS/,
    );
  });

  it('rejects duplicate tool names and duplicate approvals of one external tool', () => {
    const config = mockRegistryConfig();
    const server = config.servers[0];
    if (!server) throw new Error('fixture');
    const duplicateName = {
      ...config,
      servers: [
        {
          ...server,
          tools: [...server.tools, approvedTool({ name: 'mock.search_docs', externalName: 'x' })],
        },
      ],
    };
    expectConfigError(() => new McpRegistry(duplicateName, HOSTS), /Duplicate tool name/);
    const duplicateExternal = {
      ...config,
      servers: [
        {
          ...server,
          tools: [
            ...server.tools,
            approvedTool({ name: 'mock.again', externalName: 'search_docs' }),
          ],
        },
      ],
    };
    expectConfigError(() => new McpRegistry(duplicateExternal, HOSTS), /approved twice/);
  });
});
