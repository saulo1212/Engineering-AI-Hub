import { describe, expect, it } from 'vitest';
import { apiEnvSchema } from './api.js';
import { EnvValidationError, parseEnv } from './parse-env.js';

const validEnv = {
  NODE_ENV: 'development',
  WEB_ORIGINS: 'http://localhost:3000',
  DATABASE_URL: 'postgresql://user:secret-value@localhost:5432/eah',
  REDIS_URL: 'redis://localhost:6379',
};

describe('apiEnvSchema', () => {
  it('applies secure defaults for a minimal development environment', () => {
    const env = parseEnv(apiEnvSchema, validEnv);
    expect(env.AUTH_MODE).toBe('dev');
    expect(env.DEMO_MODE).toBe(false);
    expect(env.SWAGGER_ENABLED).toBe(false);
    expect(env.API_PORT).toBe(4000);
    expect(env.WEB_ORIGINS).toEqual(['http://localhost:3000']);
  });

  it('rejects development authentication in production', () => {
    expect(() => parseEnv(apiEnvSchema, { ...validEnv, NODE_ENV: 'production' })).toThrow(
      /AUTH_MODE/,
    );
  });

  it('rejects demonstration mode in production', () => {
    const run = () =>
      parseEnv(apiEnvSchema, {
        ...validEnv,
        NODE_ENV: 'production',
        DEMO_MODE: 'true',
      });
    expect(run).toThrow(/DEMO_MODE/);
  });

  describe('AUTH_MODE=oidc', () => {
    const oidcEnv = {
      ...validEnv,
      AUTH_MODE: 'oidc',
      OIDC_ISSUER_URL: 'https://idp.example.com/realms/eah',
      OIDC_CLIENT_ID: 'eah-web',
      OIDC_CLIENT_SECRET: 'a-sufficiently-long-secret',
      OIDC_REDIRECT_URI: 'http://localhost:3000/api/v1/auth/oidc/callback',
    };

    it('accepts a complete HTTPS configuration with default scopes', () => {
      const env = parseEnv(apiEnvSchema, oidcEnv);
      expect(env.AUTH_MODE).toBe('oidc');
      expect(env.OIDC_SCOPES).toBe('openid profile email');
      expect(env.OIDC_ALLOW_INSECURE_HTTP).toBe(false);
    });

    it('requires issuer, client and redirect settings', () => {
      expect(() => parseEnv(apiEnvSchema, { ...validEnv, AUTH_MODE: 'oidc' })).toThrow(
        /OIDC_ISSUER_URL[\s\S]*OIDC_CLIENT_ID[\s\S]*OIDC_CLIENT_SECRET[\s\S]*OIDC_REDIRECT_URI/,
      );
    });

    it('rejects a plain-HTTP issuer unless explicitly allowed outside production', () => {
      const httpIssuer = { ...oidcEnv, OIDC_ISSUER_URL: 'http://localhost:8080/realms/eah' };
      expect(() => parseEnv(apiEnvSchema, httpIssuer)).toThrow(/OIDC_ISSUER_URL/);
      expect(
        parseEnv(apiEnvSchema, { ...httpIssuer, OIDC_ALLOW_INSECURE_HTTP: 'true' }).AUTH_MODE,
      ).toBe('oidc');
      expect(() =>
        parseEnv(apiEnvSchema, {
          ...httpIssuer,
          NODE_ENV: 'production',
          OIDC_ALLOW_INSECURE_HTTP: 'true',
        }),
      ).toThrow(/OIDC_ALLOW_INSECURE_HTTP/);
    });

    it('requires the redirect URI to belong to a web origin', () => {
      expect(() =>
        parseEnv(apiEnvSchema, {
          ...oidcEnv,
          OIDC_REDIRECT_URI: 'https://evil.example.com/api/v1/auth/oidc/callback',
        }),
      ).toThrow(/OIDC_REDIRECT_URI/);
    });

    it('requires the openid scope', () => {
      expect(() => parseEnv(apiEnvSchema, { ...oidcEnv, OIDC_SCOPES: 'profile email' })).toThrow(
        /OIDC_SCOPES/,
      );
    });
  });

  it('defaults the integration host allowlist to the public GitHub API', () => {
    expect(parseEnv(apiEnvSchema, validEnv).INTEGRATION_ALLOWED_HOSTS).toEqual(['api.github.com']);
    expect(
      parseEnv(apiEnvSchema, {
        ...validEnv,
        INTEGRATION_ALLOWED_HOSTS: ' API.github.com , ghe.example.com ',
      }).INTEGRATION_ALLOWED_HOSTS,
    ).toEqual(['api.github.com', 'ghe.example.com']);
  });

  it('rejects IP literals, single-label names and URLs in the integration allowlist', () => {
    for (const value of ['169.254.169.254', 'localhost', 'https://api.github.com', 'host:8443']) {
      expect(() =>
        parseEnv(apiEnvSchema, { ...validEnv, INTEGRATION_ALLOWED_HOSTS: value }),
      ).toThrow(/INTEGRATION_ALLOWED_HOSTS/);
    }
  });

  it('rejects origins that contain a path', () => {
    expect(() =>
      parseEnv(apiEnvSchema, { ...validEnv, WEB_ORIGINS: 'http://localhost:3000/app' }),
    ).toThrow(/WEB_ORIGINS/);
  });

  it('never includes variable values in validation errors', () => {
    try {
      parseEnv(apiEnvSchema, { ...validEnv, DATABASE_URL: 'mysql://user:secret-value@host/db' });
      expect.fail('expected validation to fail');
    } catch (error) {
      expect(error).toBeInstanceOf(EnvValidationError);
      expect((error as EnvValidationError).message).not.toContain('secret-value');
      expect((error as EnvValidationError).message).toContain('DATABASE_URL');
    }
  });
});
