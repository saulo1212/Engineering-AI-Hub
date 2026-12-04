import { describe, expect, it } from 'vitest';
import { DEFAULT_POST_LOGIN_PATH, safeRedirectPath } from './auth.js';

describe('safeRedirectPath', () => {
  it.each(['/dashboard', '/projects/abc-123', '/'])('accepts the same-origin path %s', (path) => {
    expect(safeRedirectPath(path)).toBe(path);
  });

  it.each([
    'https://evil.example.com',
    '//evil.example.com',
    '/evil.example.com',
    'javascript:alert(1)',
    '/dashboard?next=//evil',
    'dashboard',
    `/${'a'.repeat(300)}`,
    null,
    undefined,
    42,
  ])('falls back to the default for %s', (value) => {
    expect(safeRedirectPath(value)).toBe(DEFAULT_POST_LOGIN_PATH);
  });
});
