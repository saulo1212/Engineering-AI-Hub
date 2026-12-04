import { describe, expect, it } from 'vitest';
import { redactQuery, redactUrl } from './redact-url.js';

describe('redactUrl', () => {
  it('redacts OAuth credentials and anti-forgery values on the callback', () => {
    const redacted = redactUrl(
      '/api/v1/auth/oidc/callback?state=abc&session_state=s1&iss=http%3A%2F%2Fidp&code=secret-code',
    );
    expect(redacted).not.toContain('secret-code');
    expect(redacted).not.toContain('state=abc');
    expect(redacted).toContain('code=%5BREDACTED%5D');
    expect(redacted).toContain('iss=http%3A%2F%2Fidp');
    expect(redacted?.startsWith('/api/v1/auth/oidc/callback?')).toBe(true);
  });

  it('matches parameter names case-insensitively', () => {
    expect(redactUrl('/cb?CODE=x&Access_Token=y')).toBe(
      '/cb?CODE=%5BREDACTED%5D&Access_Token=%5BREDACTED%5D',
    );
  });

  it('keeps URLs without sensitive parameters intact', () => {
    expect(redactUrl('/api/v1/projects')).toBe('/api/v1/projects');
    expect(redactUrl('/api/v1/auth/oidc/login?returnTo=%2Fprojects')).toBe(
      '/api/v1/auth/oidc/login?returnTo=%2Fprojects',
    );
    expect(redactUrl(undefined)).toBeUndefined();
  });
});

describe('redactQuery', () => {
  it('redacts sensitive keys of a parsed query', () => {
    expect(redactQuery({ code: 'secret', state: 'x', returnTo: '/p' })).toEqual({
      code: '[REDACTED]',
      state: '[REDACTED]',
      returnTo: '/p',
    });
    expect(redactQuery(undefined)).toBeUndefined();
  });
});
