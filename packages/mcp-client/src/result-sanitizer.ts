import type { SanitizedToolOutput } from './contracts.js';

export const REDACTED = '[REDACTED]';

/**
 * Credential shapes removed from every tool result before it reaches an agent or
 * the LLM (§28 Prohibited Output). Detection is pattern-based and therefore
 * best-effort: it complements, never replaces, least-privilege credentials on the
 * server side.
 */
const SECRET_PATTERNS: readonly RegExp[] = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{22,}\b/g,
  /\bglpat-[A-Za-z0-9_-]{20,}\b/g,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/g,
  /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}\b/g,
  /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
  /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{16,}/gi,
  /\b(password|passwd|pwd|secret|token|api[_-]?key|access[_-]?key|client[_-]?secret)(["']?\s*[:=]\s*["']?)[^\s"',;]{4,}/gi,
  /\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@]+:[^\s@/]+@/gi,
];

/** Object keys whose values are dropped whatever they contain. */
const SENSITIVE_KEYS =
  /^(authorization|cookie|set-cookie|password|passwd|secret|token|access_token|refresh_token|id_token|api_key|apikey|private_key|client_secret|credentials?)$/i;

export function redactText(text: string): string {
  let result = text;
  for (const pattern of SECRET_PATTERNS) {
    result = result.replace(pattern, (match, ...groups: unknown[]) => {
      const [first, second] = groups;
      if (/^(Bearer|Basic)/i.test(match) && typeof first === 'string')
        return `${first} ${REDACTED}`;
      if (typeof first === 'string' && typeof second === 'string' && second.length > 0) {
        return `${first}${second}${REDACTED}`;
      }
      if (/^[a-z][a-z0-9+.-]*:\/\//i.test(match)) return match.replace(/\/\/.*@/, `//${REDACTED}@`);
      return REDACTED;
    });
  }
  return result;
}

export function redactValue(value: unknown, depth = 0): unknown {
  if (depth > 32) return REDACTED;
  if (typeof value === 'string') return redactText(value);
  if (Array.isArray(value)) return value.map((item) => redactValue(item, depth + 1));
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, child]) => [
        key,
        SENSITIVE_KEYS.test(key) ? REDACTED : redactValue(child, depth + 1),
      ]),
    );
  }
  return value;
}

export interface RawToolResult {
  readonly content?: readonly unknown[];
  readonly structuredContent?: unknown;
}

export interface SanitizationOutcome {
  readonly output: SanitizedToolOutput;
  readonly resultBytes: number;
  readonly truncated: boolean;
  readonly warnings: readonly string[];
  /** True when structured content alone exceeds the limit: the result is unusable. */
  readonly oversized: boolean;
}

/**
 * Turns a raw MCP tool result into the only shape agents may see: text blocks and
 * structured content, both redacted and size-bounded. Images, audio, embedded
 * resources and resource links are dropped (unsupported content types, §28).
 */
export function sanitizeToolResult(
  raw: RawToolResult,
  maxResultBytes: number,
): SanitizationOutcome {
  const warnings: string[] = [];
  const texts: string[] = [];
  let dropped = 0;

  for (const block of raw.content ?? []) {
    if (isTextBlock(block)) texts.push(redactText(block.text));
    else dropped += 1;
  }
  if (dropped > 0) warnings.push('UNSUPPORTED_CONTENT_DROPPED');

  const structured =
    raw.structuredContent === undefined ? undefined : redactValue(raw.structuredContent);
  const structuredBytes =
    structured === undefined ? 0 : Buffer.byteLength(JSON.stringify(structured));
  if (structuredBytes > maxResultBytes) {
    return {
      output: { text: [] },
      resultBytes: structuredBytes,
      truncated: false,
      warnings,
      oversized: true,
    };
  }

  let budget = maxResultBytes - structuredBytes;
  let truncated = false;
  const boundedTexts: string[] = [];
  for (const text of texts) {
    const bytes = Buffer.byteLength(text);
    if (bytes <= budget) {
      boundedTexts.push(text);
      budget -= bytes;
      continue;
    }
    truncated = true;
    if (budget > 0) boundedTexts.push(truncateUtf8(text, budget));
    break;
  }
  if (truncated) warnings.push('RESULT_TRUNCATED');

  const resultBytes =
    structuredBytes + boundedTexts.reduce((total, text) => total + Buffer.byteLength(text), 0);
  return {
    output: structured === undefined ? { text: boundedTexts } : { text: boundedTexts, structured },
    resultBytes,
    truncated,
    warnings,
    oversized: false,
  };
}

function isTextBlock(block: unknown): block is { type: 'text'; text: string } {
  return (
    typeof block === 'object' &&
    block !== null &&
    (block as { type?: unknown }).type === 'text' &&
    typeof (block as { text?: unknown }).text === 'string'
  );
}

/** Cuts at a byte budget without splitting a UTF-8 sequence. */
function truncateUtf8(text: string, maxBytes: number): string {
  const buffer = Buffer.from(text);
  let end = Math.min(maxBytes, buffer.length);
  while (end > 0 && ((buffer[end] ?? 0) & 0xc0) === 0x80) end -= 1;
  return buffer.subarray(0, end).toString('utf8');
}
