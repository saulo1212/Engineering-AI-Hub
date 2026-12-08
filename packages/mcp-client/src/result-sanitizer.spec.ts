import { REDACTED, redactText, redactValue, sanitizeToolResult } from './result-sanitizer.js';

const GITHUB_TOKEN = `ghp_${'x1Y2z3'.repeat(7)}`;

describe('redactText', () => {
  it.each([
    [`token ${GITHUB_TOKEN} here`, `token ${REDACTED} here`],
    [`github_pat_${'A'.repeat(30)}`, REDACTED],
    ['key AKIAABCDEFGHIJKLMNOP end', `key ${REDACTED} end`],
    ['Authorization: Bearer abcdefghijklmnop.qrstuv', `Authorization: Bearer ${REDACTED}`],
    ['password=hunter22 ok', `password=${REDACTED} ok`],
    ['"api_key": "abcd1234efgh"', `"api_key": "${REDACTED}"`],
    ['postgres://app:s3cr3t@db:5432/app', `postgres://${REDACTED}@db:5432/app`],
    ['-----BEGIN RSA PRIVATE KEY-----\nMIIabc\n-----END RSA PRIVATE KEY-----', REDACTED],
    ['eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N', REDACTED],
  ])('redacts %s', (input, expected) => {
    expect(redactText(input)).toBe(expected);
  });

  it('keeps ordinary text untouched', () => {
    const text = 'Build #42 of payments-api succeeded on main in 3m12s.';
    expect(redactText(text)).toBe(text);
  });
});

describe('redactValue', () => {
  it('drops sensitive keys and redacts nested strings', () => {
    expect(
      redactValue({
        name: 'job',
        token: 'abc',
        nested: [{ Authorization: 'x', note: `see ${GITHUB_TOKEN}` }],
      }),
    ).toEqual({
      name: 'job',
      token: REDACTED,
      nested: [{ Authorization: REDACTED, note: `see ${REDACTED}` }],
    });
  });
});

describe('sanitizeToolResult', () => {
  it('keeps text and structured content, drops other content types', () => {
    const outcome = sanitizeToolResult(
      {
        content: [
          { type: 'text', text: 'hello' },
          { type: 'image', data: 'AAAA', mimeType: 'image/png' },
          { type: 'resource_link', uri: 'file:///etc/passwd', name: 'x' },
        ],
        structuredContent: { status: 'SUCCESS' },
      },
      1_000,
    );
    expect(outcome.output).toEqual({ text: ['hello'], structured: { status: 'SUCCESS' } });
    expect(outcome.warnings).toEqual(['UNSUPPORTED_CONTENT_DROPPED']);
    expect(outcome.truncated).toBe(false);
  });

  it('truncates text at the byte budget without splitting characters', () => {
    const outcome = sanitizeToolResult({ content: [{ type: 'text', text: 'ééééé' }] }, 5);
    expect(outcome.output.text).toEqual(['éé']);
    expect(outcome.truncated).toBe(true);
    expect(outcome.resultBytes).toBe(4);
    expect(outcome.warnings).toContain('RESULT_TRUNCATED');
  });

  it('flags structured content larger than the limit as oversized', () => {
    const outcome = sanitizeToolResult({ structuredContent: { data: 'x'.repeat(100) } }, 50);
    expect(outcome.oversized).toBe(true);
    expect(outcome.output.text).toEqual([]);
  });
});
