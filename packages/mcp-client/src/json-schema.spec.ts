import { McpError } from './errors.js';
import { computeToolSchemaHash, ToolSchemaValidator } from './json-schema.js';

function nested(depth: number): Record<string, unknown> {
  let schema: Record<string, unknown> = { type: 'string' };
  for (let level = 0; level < depth; level += 1) {
    schema = { type: 'object', properties: { child: schema } };
  }
  return schema;
}

function invalidSchemaMessage(schema: unknown): string {
  try {
    new ToolSchemaValidator().compile(schema, 'input');
  } catch (error) {
    expect(error).toBeInstanceOf(McpError);
    expect((error as McpError).kind).toBe('invalid_schema');
    return (error as McpError).message;
  }
  throw new Error('expected invalid_schema');
}

describe('computeToolSchemaHash', () => {
  it('does not depend on key order or description', () => {
    const a = computeToolSchemaHash({
      name: 'tool',
      inputSchema: { type: 'object', properties: { a: { type: 'string' }, b: { type: 'number' } } },
    });
    const b = computeToolSchemaHash({
      name: 'tool',
      inputSchema: { properties: { b: { type: 'number' }, a: { type: 'string' } }, type: 'object' },
    });
    expect(a).toBe(b);
    expect(a).toMatch(/^[a-f0-9]{64}$/);
  });

  it('changes when the schema or the output schema changes', () => {
    const base = { name: 'tool', inputSchema: { type: 'object' } };
    const hash = computeToolSchemaHash(base);
    expect(
      computeToolSchemaHash({ ...base, inputSchema: { type: 'object', required: ['x'] } }),
    ).not.toBe(hash);
    expect(computeToolSchemaHash({ ...base, outputSchema: { type: 'object' } })).not.toBe(hash);
  });
});

describe('ToolSchemaValidator', () => {
  it('compiles an object schema and validates input', () => {
    const validate = new ToolSchemaValidator().compile(
      {
        type: 'object',
        properties: { jobName: { type: 'string', maxLength: 5 } },
        required: ['jobName'],
        additionalProperties: false,
      },
      'input',
    );
    expect(validate({ jobName: 'ci' }).valid).toBe(true);
    expect(validate({ jobName: 'too-long-name' }).valid).toBe(false);
    expect(validate({ jobName: 'ci', extra: true }).valid).toBe(false);
    expect(validate('not an object').valid).toBe(false);
  });

  it('accepts local references', () => {
    expect(() =>
      new ToolSchemaValidator().compile(
        {
          type: 'object',
          $defs: { id: { type: 'string' } },
          properties: { id: { $ref: '#/$defs/id' } },
        },
        'input',
      ),
    ).not.toThrow();
  });

  it.each([
    [{ type: 'string' }, /must describe an object/],
    [[], /must be an object/],
    [
      { type: 'object', properties: { x: { $ref: 'https://evil.example.com/s.json' } } },
      /external content/,
    ],
    [nested(20), /nested too deeply/],
    [{ type: 'object', description: 'x'.repeat(70_000) }, /too large/],
    [{ type: 'object', properties: { x: { type: 'no-such-type' } } }, /does not compile/],
  ])('rejects unsupported schemas (%#)', (schema, message) => {
    expect(invalidSchemaMessage(schema)).toMatch(message);
  });
});
