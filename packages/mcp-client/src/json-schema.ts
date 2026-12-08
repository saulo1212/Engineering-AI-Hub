import { createHash } from 'node:crypto';
import type { JsonSchemaType, JsonSchemaValidator } from '@modelcontextprotocol/client';
import { AjvJsonSchemaValidator } from '@modelcontextprotocol/client/validators/ajv';
import { McpError } from './errors.js';

/** Limits on schemas published by external servers (§27 "reject unsupported constructs safely"). */
export const SCHEMA_LIMITS = {
  maxBytes: 64 * 1024,
  maxDepth: 12,
} as const;

/**
 * Pinned identity of a tool definition: SHA-256 of the canonical JSON of its name
 * and schemas. Descriptions are excluded on purpose: they are untrusted text and do
 * not change what the tool accepts or returns.
 */
export function computeToolSchemaHash(tool: {
  readonly name: string;
  readonly inputSchema: unknown;
  readonly outputSchema?: unknown;
}): string {
  const canonical = canonicalJson({
    name: tool.name,
    inputSchema: tool.inputSchema,
    outputSchema: tool.outputSchema ?? null,
  });
  return createHash('sha256').update(canonical).digest('hex');
}

/** JSON with object keys sorted recursively, so equal schemas hash equally. */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0,
    );
    return Object.fromEntries(entries.map(([key, child]) => [key, sortKeys(child)]));
  }
  return value;
}

/**
 * Compiles validators for external JSON Schemas after structural checks: object
 * root, bounded size and depth, and only local `$ref`s (a remote `$ref` would make
 * the validator fetch or trust content outside the reviewed definition).
 */
export class ToolSchemaValidator {
  private readonly provider = new AjvJsonSchemaValidator();

  compile(schema: unknown, label: 'input' | 'output'): JsonSchemaValidator<unknown> {
    assertSupportedSchema(schema, label);
    try {
      return this.provider.getValidator<unknown>(schema as JsonSchemaType);
    } catch (cause) {
      throw new McpError('invalid_schema', `Tool ${label} schema does not compile.`, { cause });
    }
  }
}

function assertSupportedSchema(schema: unknown, label: string): void {
  if (schema === null || typeof schema !== 'object' || Array.isArray(schema)) {
    throw new McpError('invalid_schema', `Tool ${label} schema must be an object.`);
  }
  if ((schema as { type?: unknown }).type !== 'object') {
    throw new McpError('invalid_schema', `Tool ${label} schema must describe an object.`);
  }
  if (Buffer.byteLength(JSON.stringify(schema)) > SCHEMA_LIMITS.maxBytes) {
    throw new McpError('invalid_schema', `Tool ${label} schema is too large.`);
  }
  walk(schema, 0, label);
}

function walk(node: unknown, depth: number, label: string): void {
  if (depth > SCHEMA_LIMITS.maxDepth) {
    throw new McpError('invalid_schema', `Tool ${label} schema is nested too deeply.`);
  }
  if (Array.isArray(node)) {
    for (const child of node) walk(child, depth + 1, label);
    return;
  }
  if (node === null || typeof node !== 'object') return;
  for (const [key, child] of Object.entries(node)) {
    if (
      (key === '$ref' || key === '$dynamicRef') &&
      !(typeof child === 'string' && child.startsWith('#'))
    ) {
      throw new McpError('invalid_schema', `Tool ${label} schema references external content.`);
    }
    if (key === '$id' || key === '$schema') continue;
    walk(child, depth + 1, label);
  }
}
